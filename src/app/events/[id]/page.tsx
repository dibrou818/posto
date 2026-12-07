import { cache, ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getEventById, getUpcomingEventsForPlaces, getUpcomingEventsPage, type EventWithPlace } from "@/lib/queries";
import { BackButton } from "@/components/ui/BackButton";
import { ShareButton } from "@/components/ui/ShareButton";
import { RecurrenceBadge } from "@/components/RecurrenceBadge";
import { RestrictionsBadge } from "@/components/RestrictionsBadge";
import { AccessBadge } from "@/components/AccessBadge";
import { formatEventSchedule, formatDuration, formatPrice, isEventOver } from "@/lib/eventSchedule";
import { eventShareText } from "@/lib/share";
import { AddToCalendarButton } from "@/components/ui/AddToCalendarButton";
import { getSiteOrigin } from "@/lib/site";
import { recordQrScan } from "@/lib/qrScans";
import { eventJsonLd, jsonLdScriptContent } from "@/lib/structuredData";
import { LocationMiniMap } from "@/components/LocationMiniMap";
import { EVENT_COLOR } from "@/lib/mapPopups";
import { SaveEventButton } from "@/components/consumer/SaveEventButton";
import { ContactList } from "@/components/ContactList";
import { DirectionsButton } from "@/components/DirectionsButton";
import { CalendarKindIcon } from "@/components/KindIcon";
import { EventWhenBadge } from "@/components/EventWhenBadge";
import { DistanceFromUser } from "@/components/DistanceFromUser";
import { FloatingActions } from "@/components/ui/FloatingActions";
import { CardRail } from "@/components/ui/CardRail";
import { EventCard } from "@/components/EventCard";
import { OpenStatusLabel } from "@/components/OpenStatusLabel";
import { getOpenStatus } from "@/lib/opening-hours";

const SUGGESTION_COUNT = 6;

/** Two ways to keep going after this event: more at the same place, and
 * other outings closest in time to this one (same evening first). */
function pickSuggestions(event: EventWithPlace, samePlace: EventWithPlace[], upcoming: EventWithPlace[]) {
  const live = (e: EventWithPlace) => e.id !== event.id && !isEventOver(e.start_datetime, e.end_datetime, e.duration_minutes);
  const atPlace = samePlace.filter(live).slice(0, SUGGESTION_COUNT);
  const startMs = Date.parse(event.start_datetime);
  const elsewhere = upcoming
    .filter((e) => live(e) && e.place.id !== event.place.id)
    .sort((a, b) => Math.abs(Date.parse(a.start_datetime) - startMs) - Math.abs(Date.parse(b.start_datetime) - startMs))
    .slice(0, SUGGESTION_COUNT);
  return { atPlace, elsewhere };
}

// Wrapped in React's cache() so generateMetadata and the page body below —
// both called for the same request — share one DB round trip instead of
// two: cache() memoizes by argument for the lifetime of a single render,
// which is exactly the "fetch once, use twice" case Next.js's own docs
// point at this for.
const getCachedEvent = cache(async (id: string) => {
  const supabase = await createClient();
  return getEventById(supabase, id);
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const event = await getCachedEvent(id);
  if (!event) return {};

  const dateLabel = formatEventSchedule(event.start_datetime, event.end_datetime);
  const description = event.description
    ? event.description.slice(0, 160)
    : `${dateLabel} · ${event.place.name}`;
  const imageUrl = event.cover_photo_url ?? event.place.cover_photo_url;

  return {
    title: event.title,
    description,
    openGraph: {
      title: event.title,
      description,
      type: "website",
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: event.title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function EventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ src?: string }>;
}) {
  const { id } = await params;
  const { src } = await searchParams;
  const event = await getCachedEvent(id);

  if (!event) notFound();

  // See the matching comment on the place page: awaited on purpose, one
  // fast insert, errors swallowed inside recordQrScan itself.
  const supabase = await createClient();
  await recordQrScan(supabase, "event", id, src);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [{ data: savedEvent }, samePlace, upcoming] = await Promise.all([
    user
      ? supabase
          .from("event_saves")
          .select("event_id")
          .eq("user_id", user.id)
          .eq("event_id", event.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    getUpcomingEventsForPlaces(supabase, [event.place.id], SUGGESTION_COUNT + 1),
    getUpcomingEventsPage(supabase, { limit: 24, offset: 0 }),
  ]);
  const suggestions = pickSuggestions(event, samePlace, upcoming);

  const { place } = event;
  const placeHasHours = place.opening_hours?.some((h) => h.zone_name === null) ?? false;
  const dateLabel = formatEventSchedule(event.start_datetime, event.end_datetime);
  const priceLabel = formatPrice(event.price_cents, event.price_unit);

  // The event can have its own photo; falls back to the place's when it
  // doesn't bother setting one.
  const coverPhotoUrl = event.cover_photo_url ?? place.cover_photo_url;

  const siteOrigin = await getSiteOrigin();
  const calendarEvent = {
    id: event.id,
    title: event.title,
    description: event.description,
    startDatetime: event.start_datetime,
    endDatetime: event.end_datetime,
    durationMinutes: event.duration_minutes,
    placeName: place.name,
    placeAddress: place.address,
    pageUrl: `${siteOrigin}/events/${event.id}`,
  };
  const jsonLd = eventJsonLd(event, `${siteOrigin}/events/${event.id}`);

  return (
    <div className="posto-detail-page">
      {/* Structured data only — see the matching comment on the place
          page / structuredData.ts. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScriptContent(jsonLd) }}
      />
      {/* rounded-[30px] — see the matching comment on the place page's own
          hero photo (same BackButton-over-corner pairing, same exact-match
          derivation: 12px offset + 18px button radius). */}
      <ViewTransition name={`photo-event-${event.id}`} share="morph" default="none">
        <div className="posto-detail-hero">
          {coverPhotoUrl && (
            <Image
              src={coverPhotoUrl}
              alt={event.title}
              fill
              sizes="768px"
              className="object-cover"
              preload
            />
          )}
          {!coverPhotoUrl && (
            <div className="absolute inset-0 grid place-items-center bg-gray-100 text-gray-500 [&_svg]:h-9 [&_svg]:w-9" aria-hidden="true">
              <CalendarKindIcon />
            </div>
          )}
          <div className="absolute top-3 left-3">
            <BackButton fallbackHref="/" />
          </div>
          <div className="absolute top-3 right-3 z-10">
            <ShareButton title={event.title} text={eventShareText(event.title, dateLabel, place.address)} />
          </div>
        </div>
      </ViewTransition>

      <div className="posto-detail-content pt-5 sm:pt-6">

      <div className="flex items-start justify-between gap-3">
        <h1 className="posto-title min-w-0 break-words text-gray-900">{event.title}</h1>
        <EventWhenBadge start={event.start_datetime} end={event.end_datetime} durationMinutes={event.duration_minutes} />
      </div>

      {/* The four answers that decide an outing, right under the title:
          when, where, how far, how much. */}
      <p className="mt-2 text-base font-medium leading-relaxed text-gray-900 tabular-nums">{dateLabel}</p>
      <p className="mt-1 text-[15px] text-gray-600">
        <Link href={`/places/${place.id}`} className="font-medium text-gray-900 underline-offset-4 hover:underline">
          {place.name}
        </Link>
        <DistanceFromUser lat={place.lat} lng={place.lng} prefix=" · " />
        {priceLabel && <span className="tabular-nums"> · {priceLabel}</span>}
      </p>

      <FloatingActions
        floating={
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">{event.title}</p>
              <p className="truncate text-xs text-gray-500 tabular-nums">{dateLabel}</p>
            </div>
            <DirectionsButton lat={place.lat} lng={place.lng} primary />
          </>
        }
      >
        {/* Getting there is the one primary action; saving and adding to a
            calendar sit below it, in gray. */}
        <div className="posto-action-bar posto-action-bar--lead mt-5">
          <DirectionsButton lat={place.lat} lng={place.lng} primary />
          <SaveEventButton eventId={event.id} userId={user?.id ?? null} initialSaved={Boolean(savedEvent)} />
          <AddToCalendarButton event={calendarEvent} />
        </div>
      </FloatingActions>

      {(event.recurrence_rule || event.duration_minutes || event.access) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {formatDuration(event.duration_minutes) && (
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
              Durée : {formatDuration(event.duration_minutes)}
            </span>
          )}
          <RecurrenceBadge rule={event.recurrence_rule} />
          <AccessBadge access={event.access} />
        </div>
      )}

      {event.description && (
        <section className="posto-section">
          <h2 className="posto-section-title">À propos</h2>
          <p className="whitespace-pre-line text-[15px] leading-6 text-gray-700">{event.description}</p>
        </section>
      )}

      {event.restrictions && (
        <div className="mt-3">
          <RestrictionsBadge text={event.restrictions} />
        </div>
      )}

      {/* One "Lieu" block: the venue (with its live state), then the map.
          Directions live in the action row above, so no second button. */}
      <section className="posto-section">
        <h2 className="posto-section-title">Lieu</h2>
        <Link
          href={`/places/${place.id}`}
          className="posto-detail-card posto-interactive-card flex min-h-20 items-center gap-3 p-3 text-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-gray-900/10"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
            {place.cover_photo_url && (
              <Image src={place.cover_photo_url} alt="" fill sizes="56px" className="object-cover" />
            )}
          </div>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-gray-900">{place.name}</span>
            {place.address && <span className="block truncate text-xs text-gray-500">{place.address}</span>}
            {placeHasHours && (
              <span className="mt-0.5 block text-xs">
                <OpenStatusLabel status={getOpenStatus(place.opening_hours)} />
              </span>
            )}
          </span>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4 shrink-0 text-gray-500" aria-hidden="true">
            <path d="M7.5 4.5 13 10l-5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <div className="mt-3">
          <LocationMiniMap lat={place.lat} lng={place.lng} color={EVENT_COLOR} />
        </div>
      </section>

      <ContactList place={place} />

      {suggestions.atPlace.length > 0 && (
        <div className="posto-section">
          <CardRail id="more-at-place" title={`Aussi au ${place.name}`}>
            {suggestions.atPlace.map((e) => (
              <EventCard key={e.id} event={e} morph={false} variant="tile" />
            ))}
          </CardRail>
        </div>
      )}
      {suggestions.elsewhere.length > 0 && (
        <div className="posto-section">
          <CardRail id="more-elsewhere" title="À faire aussi">
            {suggestions.elsewhere.map((e) => (
              <EventCard key={e.id} event={e} morph={false} variant="tile" />
            ))}
          </CardRail>
        </div>
      )}
      </div>
    </div>
  );
}
