import { createClient } from "@/lib/supabase/server";
import {
  getAllTags,
  getPlacesPage,
  getUpcomingEventsForPlaces,
  getUpcomingEventsPage,
} from "@/lib/queries";
import { HomeExplorer } from "@/components/HomeExplorer";
import { displayName } from "@/lib/displayName";

// The home feed is rows of cards ("Ce soir", "Demain", "Ouvert
// maintenant"…), each ending in "Tout voir" towards Découvrir, so it needs
// enough of the near future to fill them, not the whole catalogue.
const HOME_EVENTS = 40;
const HOME_PLACES = 30;
const FOR_YOU_LIMIT = 6;

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [places, events, tags, follows] = await Promise.all([
    getPlacesPage(supabase, { limit: HOME_PLACES, offset: 0 }),
    getUpcomingEventsPage(supabase, { limit: HOME_EVENTS, offset: 0 }),
    getAllTags(supabase),
    user
      ? supabase.from("place_follows").select("place_id").eq("user_id", user.id)
      : Promise.resolve({ data: null }),
  ]);

  // "Pour vous": what's coming up at the places this visitor follows.
  const followedIds = (follows.data ?? []).map((row) => row.place_id);
  const forYou = await getUpcomingEventsForPlaces(supabase, followedIds, FOR_YOU_LIMIT);

  return (
    <HomeExplorer
      initialPlaces={places}
      initialEvents={events}
      allTags={tags}
      forYou={forYou}
      viewerInitial={user ? displayName(user).charAt(0) : null}
    />
  );
}
