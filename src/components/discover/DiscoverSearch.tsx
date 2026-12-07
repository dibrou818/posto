"use client";

import { useRouter } from "next/navigation";
import { SearchBar } from "@/components/SearchBar";
import { discoverHref } from "@/lib/discover";

/** Découvrir's search field: Enter lists everything matching the words, a
 * suggested type opens that category, a place or event opens its page. */
export function DiscoverSearch() {
  const router = useRouter();
  return (
    <SearchBar
      appearance="filled"
      placeholder="Rechercher un lieu, une activité…"
      includeLocationResults={false}
      onSubmitQuery={(q) => q && router.push(discoverHref({ q }))}
      onSelectTag={(tag) => router.push(discoverHref({ type: tag.slug }))}
      onSelectResult={(r) => router.push(r.result_type === "event" ? `/events/${r.id}` : `/places/${r.place_id}`)}
      onSelectCity={(city) => router.push(`/map?lat=${city.lat}&lng=${city.lng}`)}
    />
  );
}
