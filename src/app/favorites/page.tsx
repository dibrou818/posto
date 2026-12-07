import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getFollowedPlaces, getSavedEvents } from "@/lib/queries";
import { FavoritesView } from "@/components/consumer/FavoritesView";
import { GuestFavorites } from "@/components/consumer/GuestFavorites";

export const metadata: Metadata = { title: "Mes favoris · Posto", robots: { index: false, follow: false } };

export default async function FavoritesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [places, events] = user
    ? await Promise.all([getFollowedPlaces(supabase, user.id), getSavedEvents(supabase, user.id)])
    : [[], []];

  return (
    <div className="posto-page">
      <h1 className="posto-title mb-5">Mes favoris</h1>
      {/* Without an account, favorites live on the device (see guestFavorites). */}
      {user ? <FavoritesView events={events} places={places} /> : <GuestFavorites />}
    </div>
  );
}
