import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAllPlaces, getAllTags, getPlacesPage, getUpcomingEventsPage } from "@/lib/queries";
import { EXPLORE_PAGE_SIZE } from "@/lib/explore";
import { HomeExplorer } from "@/components/HomeExplorer";
import { discoverHref, discoverTitle, parseDiscoverParams } from "@/lib/discover";
import { displayName } from "@/lib/displayName";
import { MoodLinks } from "@/components/discover/MoodLinks";
import { CategoryTile } from "@/components/discover/CategoryTile";
import { DiscoverSearch } from "@/components/discover/DiscoverSearch";
import { ProfileAvatarLink } from "@/components/ui/ProfileAvatarLink";
import { ChevronRightIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Découvrir · Posto",
  description: "Bars, karaokés, escape games, bowlings… Toutes les sorties de Lille par envie et par type de lieu.",
};

/** Découvrir has two faces on one URL. Without filters: the categories
 * (envies, then types of venue). With any filter in the query string
 * (?quand=tonight, ?type=bar, ?q=quiz…): that filtered list, with the full
 * filter bar to refine it. */
export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseDiscoverParams(await searchParams);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const viewerInitial = user ? displayName(user).charAt(0) : null;

  if (filters) {
    const [places, events, tags] = await Promise.all([
      getPlacesPage(supabase, { limit: EXPLORE_PAGE_SIZE, offset: 0 }),
      getUpcomingEventsPage(supabase, { limit: EXPLORE_PAGE_SIZE, offset: 0 }),
      getAllTags(supabase),
    ]);
    const tagLabel = filters.tagSlug ? (tags.find((t) => t.slug === filters.tagSlug)?.label ?? null) : null;
    return (
      <HomeExplorer
        // A new filter set is a new screen: remount so it seeds again.
        key={JSON.stringify(filters)}
        variant="results"
        initial={filters}
        title={discoverTitle(filters, tagLabel)}
        initialPlaces={places}
        initialEvents={events}
        allTags={tags}
        viewerInitial={viewerInitial}
      />
    );
  }

  const [places, tags] = await Promise.all([getAllPlaces(supabase), getAllTags(supabase)]);
  // Only the types that have venues, busiest first, each pictured by one
  // of its own venues.
  const categories = tags
    .map((tag) => {
      const tagged = places.filter((p) => p.tags.some((t) => t.id === tag.id));
      return { tag, count: tagged.length, imageUrl: tagged.find((p) => p.cover_photo_url)?.cover_photo_url ?? null };
    })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-3 pb-24 sm:px-6 md:pt-6 md:pb-16">
      <div className="flex min-h-11 items-center justify-end md:hidden">
        <ProfileAvatarLink initial={viewerInitial} />
      </div>
      <h1 className="posto-heading mt-1 text-[32px] leading-[1.1] tracking-[-0.02em] text-gray-900 sm:text-4xl">Découvrir</h1>
      <div className="relative z-20 mt-4">
        <DiscoverSearch />
      </div>

      <section aria-labelledby="moods" className="mt-8">
        <h2 id="moods" className="mb-3 text-xl font-semibold tracking-tight text-gray-900">Envies</h2>
        <MoodLinks layout="grid" />
      </section>

      {categories.length > 0 && (
        <section aria-labelledby="types" className="mt-10">
          <h2 id="types" className="mb-3 text-xl font-semibold tracking-tight text-gray-900">Types de lieux</h2>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c, i) => (
              <CategoryTile
                key={c.tag.id}
                href={discoverHref({ type: c.tag.slug })}
                label={c.tag.label}
                count={c.count}
                imageUrl={c.imageUrl}
                eager={i < 4}
              />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="browse-all" className="mt-10">
        <h2 id="browse-all" className="mb-1 text-xl font-semibold tracking-tight text-gray-900">Tout parcourir</h2>
        <div className="divide-y divide-gray-200">
          <Link href={discoverHref({ vue: "event" })} className="flex min-h-14 items-center justify-between gap-3 py-3 text-[15px] font-medium text-gray-900">
            Tous les événements
            <ChevronRightIcon />
          </Link>
          <Link href={discoverHref({ vue: "place" })} className="flex min-h-14 items-center justify-between gap-3 py-3 text-[15px] font-medium text-gray-900">
            Tous les lieux
            <ChevronRightIcon />
          </Link>
        </div>
      </section>
    </div>
  );
}
