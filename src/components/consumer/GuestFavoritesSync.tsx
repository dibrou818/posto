"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { clearGuestFavorites, readGuestFavorites } from "@/lib/guestFavorites";

/** Moves favorites kept on the device into the account once the visitor is
 * signed in, so nothing saved before signing up is lost. Renders nothing. */
export function GuestFavoritesSync() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    async function sync(userId: string) {
      const { event, place } = readGuestFavorites();
      if (event.length === 0 && place.length === 0) return;
      const [saves, follows] = await Promise.all([
        event.length
          ? supabase
              .from("event_saves")
              .upsert(event.map((event_id) => ({ user_id: userId, event_id })), {
                onConflict: "user_id,event_id",
                ignoreDuplicates: true,
              })
          : Promise.resolve({ error: null }),
        place.length
          ? supabase
              .from("place_follows")
              .upsert(place.map((place_id) => ({ user_id: userId, place_id })), {
                onConflict: "user_id,place_id",
                ignoreDuplicates: true,
              })
          : Promise.resolve({ error: null }),
      ]);
      // Kept on the device if either write failed, to try again next time.
      if (saves.error || follows.error) return;
      clearGuestFavorites();
      router.refresh();
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) void sync(session.user.id);
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  return null;
}
