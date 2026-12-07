import type { AccessValue } from "@/lib/access";
import { isAccessValue } from "@/lib/access";
import type { BudgetFilterValue } from "@/lib/budgetFilter";
import type { EventDateFilterValue } from "@/lib/eventDateFilter";
import type { EventMoment } from "@/lib/eventMoment";
import type { ResultKindFilter } from "@/lib/resultFilter";

/** What a Découvrir results screen starts filtered on, read from its URL so
 * every category, "envie" and "Tout voir" link is a plain shareable link:
 * /discover?quand=tonight, /discover?type=bar, /discover?prix=free… */
export type DiscoverFilters = {
  kind: ResultKindFilter;
  tagSlug: string | null;
  date: EventDateFilterValue | null;
  openNow: boolean;
  budget: BudgetFilterValue | null;
  access: AccessValue | null;
  query: string;
};

type Params = Record<string, string | string[] | undefined>;

const DATE_KINDS = ["today", "tonight", "tomorrow", "weekend", "week"] as const;
const VIEW_KINDS: ResultKindFilter[] = ["event", "place", "all"];

function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Null when the URL carries no filter at all: Découvrir then shows its
 * categories instead of a result list. */
export function parseDiscoverParams(params: Params): DiscoverFilters | null {
  const quand = one(params.quand);
  const vue = one(params.vue);
  const type = one(params.type)?.trim() || null;
  const prix = one(params.prix);
  const acces = one(params.acces);
  const query = one(params.q)?.trim().slice(0, 80) ?? "";
  const openNow = one(params.ouvert) === "1" || quand === "now";
  const date = DATE_KINDS.find((kind) => kind === quand);
  const budget = prix === "free" ? "free" : null;
  const access = isAccessValue(acces) ? acces : null;
  const explicitKind = VIEW_KINDS.find((kind) => kind === vue);

  if (!explicitKind && !type && !date && !openNow && !budget && !access && !query) return null;

  return {
    // A date, a price or an access rule only exist on events; a type with
    // nothing else reads best as places, the venues of that kind.
    kind: explicitKind ?? (date || budget || access ? "event" : type ? "place" : "all"),
    tagSlug: type,
    date: date ? { kind: date } : null,
    openNow,
    budget,
    access,
    query,
  };
}

export function discoverHref(params: Record<string, string>): string {
  return `/discover?${new URLSearchParams(params).toString()}`;
}

/** "Tout voir" from a home-feed section to its full list. */
export function momentHref(moment: EventMoment): string {
  if (moment === "now") return discoverHref({ quand: "now", vue: "event" });
  if (moment === "later") return discoverHref({ vue: "event" });
  return discoverHref({ quand: moment, vue: "event" });
}

export type MoodIcon = "moon" | "calendar" | "clock" | "ticket" | "walk" | "glass";

/** The "envies" of Découvrir: the questions people actually start from,
 * each one a ready-made filter. */
export const MOODS: { key: string; label: string; hint: string; icon: MoodIcon; params: Record<string, string> }[] = [
  { key: "tonight", label: "Ce soir", hint: "Les sorties de la soirée", icon: "moon", params: { quand: "tonight", vue: "event" } },
  { key: "weekend", label: "Ce week-end", hint: "Vendredi soir à dimanche", icon: "calendar", params: { quand: "weekend", vue: "event" } },
  { key: "open", label: "Ouvert maintenant", hint: "Lieux ouverts à cette heure", icon: "clock", params: { ouvert: "1", vue: "place" } },
  { key: "free", label: "Gratuit", hint: "Événements sans frais", icon: "ticket", params: { prix: "free", vue: "event" } },
  { key: "walk-in", label: "Sans réserver", hint: "On peut venir comme ça", icon: "walk", params: { acces: "free", vue: "event" } },
  { key: "drink", label: "Boire un verre", hint: "Bars et terrasses", icon: "glass", params: { type: "bar", vue: "place" } },
];

const DATE_TITLES: Record<string, string> = {
  today: "Aujourd'hui",
  tonight: "Ce soir",
  tomorrow: "Demain",
  weekend: "Ce week-end",
  week: "Cette semaine",
};

/** The large title of a results screen, from what it is filtered on. */
export function discoverTitle(filters: DiscoverFilters, tagLabel: string | null): string {
  if (filters.query) return `« ${filters.query} »`;
  if (filters.tagSlug === "bar" && filters.kind === "place" && !filters.date) return "Boire un verre";
  if (tagLabel) return tagLabel;
  if (filters.budget === "free") return "Gratuit";
  if (filters.access === "free") return "Sans réserver";
  if (filters.date) return DATE_TITLES[filters.date.kind] ?? "Événements";
  if (filters.openNow) return filters.kind === "place" ? "Ouvert maintenant" : "En ce moment";
  if (filters.kind === "place") return "Tous les lieux";
  if (filters.kind === "event") return "Tous les événements";
  return "Tout";
}
