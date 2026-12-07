import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getFollowedPlaces, getPlacesByOwner, getSavedEvents } from "@/lib/queries";
import { SignOutButton } from "@/components/SignOutButton";
import { EventCard } from "@/components/EventCard";
import { CardRail } from "@/components/ui/CardRail";
import { ListGroup, ListIcons, ListRow } from "@/components/ui/ListGroup";
import { getEventStatus } from "@/lib/dashboardEventStatus";
import { displayName } from "@/lib/displayName";
import { buttonClass } from "@/lib/ui";

export const metadata: Metadata = { title: "Profil · Posto", robots: { index: false, follow: false } };

const pageClass =
  "mx-auto w-full max-w-2xl px-4 pt-5 pb-24 sm:px-6 md:pt-8 md:pb-16";
const titleClass = "posto-heading text-[32px] leading-[1.1] tracking-[-0.02em] text-gray-900 sm:text-4xl";

/** Profil, the fifth tab. Signed out it is a real page, not a bare login
 * form: why an account helps, one button to create it, and the same links
 * a member has. Signed in: who you are, what's coming up, then settings
 * grouped the way the platform apps group them. */
export default async function AccountPage() {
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

      <ListGroup title="Compte">
        <ListRow href="/account/settings" icon={ListIcons.gear} label="Paramètres" detail="Email, mot de passe et sécurité" />
      </ListGroup>

      <ListGroup title="Professionnels">
        <ListRow
          href={places.length ? "/dashboard" : "/dashboard/places/new"}
          icon={ListIcons.store}
          label={places.length ? "Espace professionnel" : "Ajouter mon lieu"}
          detail={
            places.length
              ? `Gérer ${places.length === 1 ? places[0].name : `mes ${places.length} lieux`}`
              : "Présenter mon lieu et publier ses événements"
          }
        />
      </ListGroup>

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <SignOutButton className="flex min-h-14 w-full items-center justify-center px-4 text-[15px] font-medium text-red-600 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:bg-gray-50" />
      </div>
    </div>
  );
}
