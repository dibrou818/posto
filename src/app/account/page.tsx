import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getFollowedPlaces, getPlacesByOwner, getSavedEvents } from "@/lib/queries";
import { SignOutButton } from "@/components/SignOutButton";
import { EventCard } from "@/components/EventCard";
import { CardRail } from "@/components/ui/CardRail";
import { ListGroup, ListIcons, ListRow } from "@/components/ui/ListGroup";
import { getEventStatus } from "@/lib/dashboardEventStatus";
import { displayName } from "@/lib/displayName";
import { buttonClass, segmentedItemClass, segmentedTrackClass } from "@/lib/ui";
import { isEventOver } from "@/lib/eventSchedule";
import { getOpenStatus, formatOpenStatus } from "@/lib/opening-hours";

export const metadata: Metadata = { title: "Profil · Posto", robots: { index: false, follow: false } };

const pageClass =
  "mx-auto w-full max-w-2xl px-4 pt-5 pb-24 sm:px-6 md:pt-8 md:pb-16";
const titleClass = "posto-heading text-[32px] leading-[1.1] tracking-[-0.02em] text-gray-900 sm:text-4xl";

/** Profil, the fifth tab. Signed out it is a real page, not a bare login
 * form: why an account helps, one button to create it, and the same links
 * a member has. Signed in: who you are, what's coming up, then settings
 * grouped the way the platform apps group them.
 *
 * An account that owns a venue has two hats. Its profile opens on the pro
 * side (its venues, one button into the dashboard) and a Pro / Perso switch
 * at the top flips to the personal side, so the two never mix on one
 * screen. The side is in the URL (?espace=perso) so back and reload keep it. */
export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ espace?: string }>;
}) {
  const { espace } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className={pageClass}>
        <h1 className={titleClass}>Profil</h1>
        <section className="mt-6 rounded-3xl bg-gray-100 px-5 py-6 text-center">
          <span aria-hidden="true" className="mx-auto grid size-16 place-items-center rounded-full bg-white text-gray-500">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
            </svg>
          </span>
          <h2 className="mt-4 text-xl font-semibold tracking-tight text-gray-900">Gardez vos sorties partout</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[15px] leading-relaxed text-gray-600">
            Avec un compte, vos événements enregistrés et vos lieux suivis vous suivent sur tous vos appareils.
          </p>
          <Link href="/signup" className={buttonClass("default", "mt-5 w-full sm:w-auto sm:min-w-64")}>
            Créer un compte
          </Link>
          <p className="mt-3 text-sm text-gray-600">
            Déjà inscrit ?{" "}
            <Link href="/login" className="font-semibold text-gray-900 underline underline-offset-4">
              Se connecter
            </Link>
          </p>
        </section>

        <ListGroup title="Mon activité">
          <ListRow href="/favorites" icon={ListIcons.bookmark} label="Favoris" detail="Gardés sur cet appareil" />
          <ListRow href="/discover" icon={ListIcons.compass} label="Découvrir" detail="Toutes les sorties par envie" />
        </ListGroup>
        <ListGroup title="Professionnels">
          <ListRow href="/dashboard/places/new" icon={ListIcons.store} label="Ajouter mon lieu" detail="Présenter mon lieu et publier ses événements" />
        </ListGroup>
      </div>
    );
  }

  const [places, savedEvents, followedPlaces] = await Promise.all([
    getPlacesByOwner(supabase, user.id),
    getSavedEvents(supabase, user.id),
    getFollowedPlaces(supabase, user.id),
  ]);
  const name = displayName(user);
  const now = new Date();
  const upcoming = savedEvents.filter((event) => getEventStatus(event, now).key !== "past");
  const isPro = places.length > 0;
  const side: "pro" | "perso" = isPro && espace !== "perso" ? "pro" : "perso";

  // Pro side: what's still to come at each venue, in one query.
  const upcomingByPlace = new Map<string, number>();
  if (side === "pro") {
    const { data: events } = await supabase
      .from("events")
      .select("place_id, start_datetime, end_datetime, duration_minutes")
      .in("place_id", places.map((place) => place.id));
    for (const event of events ?? []) {
      if (isEventOver(event.start_datetime, event.end_datetime, event.duration_minutes, now)) continue;
      upcomingByPlace.set(event.place_id, (upcomingByPlace.get(event.place_id) ?? 0) + 1);
    }
  }
  const upcomingProEvents = [...upcomingByPlace.values()].reduce((sum, n) => sum + n, 0);
  const openPlaces = places.filter((place) => getOpenStatus(place.opening_hours).open).length;

  return (
    <div className={pageClass}>
      <h1 className="sr-only">Profil</h1>
      <header className="flex items-center gap-4">
        <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-full bg-gray-900 posto-heading text-2xl text-white">
          {name.charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="posto-heading truncate text-2xl tracking-tight text-gray-900">{name}</p>
          <p className="truncate text-sm text-gray-500">{user.email}</p>
        </div>
      </header>

      {isPro && (
        <nav aria-label="Espace" className={`${segmentedTrackClass} mt-6`}>
          <Link href="/account" replace scroll={false} aria-current={side === "pro" ? "page" : undefined} className={segmentedItemClass(side === "pro", "text-center")}>
            Pro
          </Link>
          <Link href="/account?espace=perso" replace scroll={false} aria-current={side === "perso" ? "page" : undefined} className={segmentedItemClass(side === "perso", "text-center")}>
            Perso
          </Link>
        </nav>
      )}

      {side === "pro" ? (
        <>
          <section className="mt-6 rounded-3xl bg-gray-100 p-5">
            <p className="text-sm font-medium text-gray-500">Espace professionnel</p>
            <p className="mt-1 text-xl font-semibold tracking-tight text-gray-900">
              {places.length === 1 ? places[0].name : `${places.length} lieux`}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <dt className="text-sm text-gray-500">Événements à venir</dt>
                <dd className="posto-heading text-2xl text-gray-900 tabular-nums">{upcomingProEvents}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">{places.length > 1 ? "Lieux ouverts" : "En ce moment"}</dt>
                <dd className="posto-heading text-2xl text-gray-900 tabular-nums">
                  {places.length > 1 ? `${openPlaces}/${places.length}` : openPlaces ? "Ouvert" : "Fermé"}
                </dd>
              </div>
            </dl>
            <Link href="/dashboard" className={buttonClass("default", "mt-5 w-full")}>
              Ouvrir l’espace pro
            </Link>
          </section>

          <ListGroup title={places.length > 1 ? "Mes lieux" : "Mon lieu"}>
            {places.map((place) => {
              const count = upcomingByPlace.get(place.id) ?? 0;
              const hasHours = place.opening_hours.some((h) => h.zone_name === null);
              return (
                <ListRow
                  key={place.id}
                  href={`/dashboard/places/${place.id}`}
                  label={place.name}
                  detail={[hasHours ? formatOpenStatus(getOpenStatus(place.opening_hours)) : null, `${count} ${count > 1 ? "événements à venir" : "événement à venir"}`].filter(Boolean).join(" · ")}
                  media={
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {place.cover_photo_url && <Image src={place.cover_photo_url} alt="" fill sizes="40px" className="object-cover" />}
                    </span>
                  }
                />
              );
            })}
          </ListGroup>

          <ListGroup title="Actions rapides">
            {places.length === 1 && (
              <ListRow href={`/dashboard/places/${places[0].id}/evenements/nouveau`} icon={ListIcons.megaphone} label="Publier un événement" />
            )}
            <ListRow href="/dashboard/places/new" icon={ListIcons.plus} label="Ajouter un lieu" />
            <ListRow href={`/places/${places[0].id}`} icon={ListIcons.compass} label="Voir ma page publique" detail={places.length > 1 ? places[0].name : undefined} />
          </ListGroup>
        </>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div className="mt-8">
              <CardRail id="upcoming-saved" title="Bientôt" subtitle="Vos sorties enregistrées" href="/favorites">
                {upcoming.slice(0, 6).map((event) => (
                  <EventCard key={event.id} event={event} morph={false} variant="tile" />
                ))}
              </CardRail>
            </div>
          )}

          <ListGroup title="Mon activité">
            <ListRow href="/favorites" icon={ListIcons.calendar} label="Sorties enregistrées" value={upcoming.length} />
            <ListRow href="/favorites" icon={ListIcons.heart} label="Lieux suivis" value={followedPlaces.length} />
          </ListGroup>

          {!isPro && (
            <ListGroup title="Professionnels">
              <ListRow href="/dashboard/places/new" icon={ListIcons.store} label="Ajouter mon lieu" detail="Présenter mon lieu et publier ses événements" />
            </ListGroup>
          )}
        </>
      )}

      <ListGroup title="Compte">
        <ListRow href="/account/settings" icon={ListIcons.gear} label="Paramètres" detail="Email, mot de passe et sécurité" />
      </ListGroup>

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <SignOutButton className="flex min-h-14 w-full items-center justify-center px-4 text-[15px] font-medium text-red-600 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:bg-gray-50" />
      </div>
    </div>
  );
}
