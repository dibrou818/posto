"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import type { PlaceWithRelations, EventWithPlace, Tag } from "@/lib/queries";
import type { MapFocusTarget, MapSheetItem, MapViewportBounds } from "@/components/Map";
import { SearchBar, type SearchResult, type CityResult } from "@/components/SearchBar";
import { ExploreFilterBar } from "@/components/ExploreFilterBar";
import { MapResultsSheet } from "@/components/MapResultsSheet";
import { MapBottomSheet } from "@/components/MapBottomSheet";
import { usePlacesExplorer } from "@/lib/usePlacesExplorer";
import type { ResultKindFilter } from "@/lib/resultFilter";
import { useEventFilters } from "@/lib/useEventFilters";
import { isOpenNow } from "@/lib/opening-hours";
import { eventMatchesTag } from "@/lib/eventTags";
import { readUserLocation } from "@/lib/userLocationStore";

const CITY_ZOOM = 12;
// Close enough to see what is within walking distance.
const USER_ZOOM = 14;

// Close to the Liberty style's own background tone (a warm off-white, not
// stark white) so the moment the real map's canvas fades in over this isn't
// itself a visible color jump — this is a placeholder to hand off from, not
// something the user should consciously register as "the loading screen".
const Map = dynamic(() => import("@/components/Map").then((m) => m.Map), {
  ssr: false,
  loading: () => <div className="h-full w-full" style={{ background: "#f2efe6" }} />,
});

/** Prevents the page behind the map from scrolling/bouncing on mobile while
 * this view is mounted — only the map itself should pan, not the page. */
function useLockBodyScroll() {
  useEffect(() => {
    const { style } = document.body;
    const previousOverflow = style.overflow;
    const previousOverscroll = style.overscrollBehavior;
    style.overflow = "hidden";
    style.overscrollBehavior = "none";
    return () => {
      style.overflow = previousOverflow;
      style.overscrollBehavior = previousOverscroll;
    };
  }, []);
}

/** Reads ?lat=&lng= (set when a city was picked from the search bar on
 * another page — see HomeExplorer) so the map opens already centered there. */
function useInitialCityFocus(): MapFocusTarget | null {
  const searchParams = useSearchParams();
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");
  // `.get()` returns null when the param is absent, and Number(null) is 0
  // (not NaN) — without this check every plain visit to /map would "focus"
  // on [0, 0], off the coast of Africa, instead of falling back to Lille.
  if (!latParam || !lngParam) return null;

  const lat = Number(latParam);
  const lng = Number(lngParam);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return { id: "city:initial", lat, lng, zoom: CITY_ZOOM };
}

function inBounds(lat: number, lng: number, bounds: MapViewportBounds | null) {
  if (!bounds) return true;
  return lat >= bounds.south && lat <= bounds.north && lng >= bounds.west && lng <= bounds.east;
}

export function FullScreenMap({
  places,
  events,
  allTags,
}: {
  places: PlaceWithRelations[];
  events: EventWithPlace[];
  allTags: Tag[];
}) {
  useLockBodyScroll();
  const { selectedTag, setSelectedTag, places: filteredPlaces } = usePlacesExplorer(places);
  const [focusTarget, setFocusTarget] = useState<MapFocusTarget | null>(useInitialCityFocus());
  // Same default as the home page: events first, places when none is planned.
  const [kindFilter, setKindFilter] = useState<ResultKindFilter>(events.length > 0 ? "event" : "place");
  // Opens on the visitor rather than on central Lille, when a real position
  // is known this session (the home page asks on arrival). A city passed in
  // the URL still wins.
  useEffect(() => {
    if (focusTarget) return;
    const stored = readUserLocation();
    if (!stored || stored.approximate) return;
    queueMicrotask(() =>
      setFocusTarget({ id: "me:initial", lat: stored.lat, lng: stored.lng, zoom: USER_ZOOM }),
    );
    // Once, on arrival only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Same filters, same hook, as the home page (see useEventFilters).
  const filters = useEventFilters();
  const [viewport, setViewport] = useState<MapViewportBounds | null>(null);
  // Mobile-only: which pin's preview the bottom sheet is showing (see
  // Map.tsx's onSelectPlace/onSelectEvent — desktop never sets this, it
  // keeps using Leaflet's own popup instead).
  const [sheetItem, setSheetItem] = useState<MapSheetItem | null>(null);

  const tagFilteredEvents = useMemo(
    () => (selectedTag ? events.filter((e) => eventMatchesTag(e, selectedTag.id)) : events),
    [events, selectedTag],
  );

  // Which markers are actually shown follows the Lieux/Événements toggle —
  // "place" hides events entirely and vice versa, "all" shows both.
  const visiblePlaces = useMemo(() => {
    if (kindFilter === "event") return [];
    return filters.openNowOnly ? filteredPlaces.filter((p) => isOpenNow(p.opening_hours)) : filteredPlaces;
  }, [kindFilter, filteredPlaces, filters.openNowOnly]);
  const visibleEvents = useMemo(() => {
    if (kindFilter === "place") return [];
    return tagFilteredEvents.filter(filters.matchesEvent);
  }, [tagFilteredEvents, kindFilter, filters.matchesEvent]);

  // What the results sheet lists: the visible markers that are inside the
  // part of the map currently on screen — events soonest first, then places.
  const areaItems = useMemo((): MapSheetItem[] => {
    const eventItems: MapSheetItem[] = visibleEvents
      .filter((event) => inBounds(event.place.lat, event.place.lng, viewport))
      .map((event) => ({ kind: "event", event }));
    const placeItems: MapSheetItem[] = visiblePlaces
      .filter((place) => inBounds(place.lat, place.lng, viewport))
      .map((place) => ({ kind: "place", place }));
    return [...eventItems, ...placeItems];
  }, [visibleEvents, visiblePlaces, viewport]);

  function handleSelectItem(item: MapSheetItem) {
    // Same id scheme the search results use: Map recognises it, flies there
    // and (on a phone) opens the pin's preview sheet.
    if (item.kind === "place") setFocusTarget({ id: item.place.id, lat: item.place.lat, lng: item.place.lng });
    else setFocusTarget({ id: item.event.id, lat: item.event.place.lat, lng: item.event.place.lng });
  }

  function handleSelectResult(result: SearchResult) {
    // Events are keyed by their own id on the map (see EventClusteredMarkers),
    // places by place_id — same field the search API already returns.
    const id = result.result_type === "event" ? result.id : result.place_id;
    // Re-selecting the same place should still re-trigger the zoom/popup
    // even if it's already the focus target.
    setFocusTarget({ id, lat: result.lat, lng: result.lng });
  }

  function handleSelectCity(city: CityResult) {
    // No marker will ever match this id, so Map falls back to a plain
    // flyTo — exactly what a city/area (or street address — same shape,
    // see SearchBar's "address" bucket) target needs (no popup to open).
    // A picked address carries its own tighter zoom; a city has none and
    // falls back to the wide CITY_ZOOM.
    setFocusTarget({ id: `city:${city.label}:${Date.now()}`, lat: city.lat, lng: city.lng, zoom: city.zoom ?? CITY_ZOOM });
  }

  return (
    <div className="map-has-sheet relative min-h-0 flex-1">
      <div className="absolute inset-0">
        <Map
          places={visiblePlaces}
          events={visibleEvents}
          focusTarget={focusTarget}
          onSelectPlace={(place) => setSheetItem({ kind: "place", place })}
          onSelectEvent={(event) => setSheetItem({ kind: "event", event })}
          onDismissSelection={() => setSheetItem(null)}
          onViewportChange={setViewport}
        />
      </div>

      <MapResultsSheet items={areaItems} hidden={sheetItem !== null} onSelect={handleSelectItem} />
      <MapBottomSheet item={sheetItem} onClose={() => setSheetItem(null)} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] flex flex-col items-center gap-2 p-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="flex w-full max-w-xl items-center gap-2">
          <div className="pointer-events-auto min-w-0 flex-1">
            <SearchBar
              onSelectTag={setSelectedTag}
              onSelectResult={handleSelectResult}
              onSelectCity={handleSelectCity}
              placeholder="Rechercher sur la carte"
              filter={kindFilter}
              onFilterChange={setKindFilter}
              inputRoundingClassName="rounded-full"
            />
          </div>
        </div>
        {/* The literal same filter row as the home page (KindFilter/
            DateFilter/BudgetFilter — see HomeExplorer.tsx), not a
            different funnel-icon panel that used to hide the exact same
            three choices behind an extra tap and its own bespoke layout.
            A visitor who's learned these chips on the home page recognizes
            them here immediately, because they *are* the same chips. Same
            mobile-grid/desktop-flex responsive split as the home page's own
            row too (see its own comment) — full-width, evenly-filled chips
            on a narrow screen instead of a ragged content-sized wrap. */}
        <div className="pointer-events-auto w-full max-w-xl">
          <ExploreFilterBar
            kind={kindFilter}
            onKindChange={setKindFilter}
            filters={filters}
            tags={allTags}
            selectedTag={selectedTag}
            onSelectTag={setSelectedTag}
            resultCount={visibleEvents.length + visiblePlaces.length}
          />
        </div>
      </div>
    </div>
  );
}
