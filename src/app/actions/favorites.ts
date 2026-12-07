"use server";

import { createClient } from "@/lib/supabase/server";
import { getEventsByIds, getPlacesByIds } from "@/lib/queries";

const MAX_IDS = 100;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The events and places behind a guest's favorites (ids kept on their
 * device). Public data only, so no session needed; ids are checked so a
 * tampered storage value can't reach the query. */
export async function loadGuestFavorites(eventIds: string[], placeIds: string[]) {
  const clean = (ids: string[]) => ids.filter((id) => typeof id === "string" && UUID.test(id)).slice(0, MAX_IDS);
  const supabase = await createClient();
  const [events, places] = await Promise.all([
    getEventsByIds(supabase, clean(eventIds)),
    getPlacesByIds(supabase, clean(placeIds)),
  ]);
  return { events, places };
}
