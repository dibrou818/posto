"use client";

import { segmentedItemClass, segmentedTrackClass } from "@/lib/ui";
import { useState, type ReactNode } from "react";

/** Événements / Lieux switch for the favourites page: one tap, no scrolling
 * past one list to reach the other. Both panels are rendered by the server
 * page and passed in, so this only decides which one is visible. */
export function FavoritesTabs({
  eventsCount,
  placesCount,
  events,
  places,
}: {
  eventsCount: number;
  placesCount: number;
  events: ReactNode;
  places: ReactNode;
}) {
  const [tab, setTab] = useState<"events" | "places">("events");
  const options = [
    { value: "events" as const, label: "Événements", count: eventsCount },
    { value: "places" as const, label: "Lieux", count: placesCount },
  ];

  return (
    <>
      <div role="tablist" aria-label="Type de favoris" className={`mb-6 w-full sm:w-fit ${segmentedTrackClass}`}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            id={`favorites-tab-${option.value}`}
            aria-selected={tab === option.value}
            aria-controls={`favorites-panel-${option.value}`}
            onClick={() => setTab(option.value)}
            className={segmentedItemClass(tab === option.value, "px-4 sm:flex-none")}
          >
            {option.label}
            <span className="ml-1.5 text-xs font-medium text-gray-500 tabular-nums">{option.count}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="favorites-panel-events" aria-labelledby="favorites-tab-events" hidden={tab !== "events"}>
        {events}
      </div>
      <div role="tabpanel" id="favorites-panel-places" aria-labelledby="favorites-tab-places" hidden={tab !== "places"}>
        {places}
      </div>
    </>
  );
}
