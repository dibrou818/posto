"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { EventWithPlace, PlaceWithRelations } from "@/lib/queries";
import { useGuestFavorites } from "@/lib/guestFavorites";
import { loadGuestFavorites } from "@/app/actions/favorites";
import { FavoritesView } from "@/components/consumer/FavoritesView";

/** Favorites of a visitor without an account: the ids kept on this device,
 * loaded into the same lists an account gets, with a quiet offer to sign in
 * to keep them on every device. */
export function GuestFavorites() {
  const ids = useGuestFavorites();
  const [data, setData] = useState<{ events: EventWithPlace[]; places: PlaceWithRelations[] } | null>(null);
  const key = `${ids.event.join(",")}|${ids.place.join(",")}`;

  useEffect(() => {
    let cancelled = false;
    loadGuestFavorites(ids.event, ids.place)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setData({ events: [], places: [] });
      });
    return () => {
      cancelled = true;
    };
    // `key` stands for both id lists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!data) {
    return (
      <div aria-busy="true" className="flex flex-col gap-3">
        <div className="posto-skeleton h-10 w-56 rounded-full" />
        <div className="posto-skeleton h-24 rounded-2xl" />
        <div className="posto-skeleton h-24 rounded-2xl" />
      </div>
    );
  }

  const hasAny = ids.event.length + ids.place.length > 0;
  return (
    <div className="flex flex-col gap-6">
      {hasAny && (
        <p className="text-sm text-gray-600">
          Gardés sur cet appareil.{" "}
          <Link href="/login?next=%2Ffavorites" className="font-medium text-gray-900 underline underline-offset-4">
            Connectez-vous
          </Link>{" "}
          pour les retrouver partout.
        </p>
      )}
      <FavoritesView events={data.events} places={data.places} />
    </div>
  );
}
