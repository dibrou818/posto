"use client";

import type { ReactNode } from "react";
import type { Tag } from "@/lib/queries";
import type { ResultKindFilter } from "@/lib/resultFilter";
import type { TagFilter } from "@/lib/usePlacesExplorer";
import type { EventFilters } from "@/lib/useEventFilters";
import { ALL_EVENT_DATES, type EventDateFilterValue } from "@/lib/eventDateFilter";
import { KindFilter } from "@/components/KindFilter";
import { DateFilter } from "@/components/DateFilter";
import { WhatFilter } from "@/components/WhatFilter";
import { FiltersSheet } from "@/components/FiltersSheet";

// The one-tap answers to "quand ?", shown as chips instead of hidden in a
// dropdown: that is the first thing someone looking for an outing decides.
const TIME_CHIPS: { kind: "tonight" | "tomorrow" | "weekend"; label: string }[] = [
  { kind: "tonight", label: "Ce soir" },
  { kind: "tomorrow", label: "Demain" },
  { kind: "weekend", label: "Ce week-end" },
];

/** A plain on/off chip, the same height as the dropdown chips beside it. */
function QuickChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-[38px] shrink-0 items-center rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/30 ${
        active ? "border-gray-900 bg-gray-900 text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );
}

/** The filter bar shared by the home page and the map, so a filter learned
 * on one works the same on the other. Two rows: Événements / Lieux / Tout
 * with the "Filtres" sheet beside it, then one scrolling row of chips:
 * Où (home only, `locationChip`), Maintenant, Ce soir, Demain, Ce week-end,
 * Quoi, and a calendar for any other date. */
export function ExploreFilterBar({
  kind,
  onKindChange,
  filters,
  tags,
  selectedTag,
  onSelectTag,
  locationChip,
  resultCount,
}: {
  kind: ResultKindFilter;
  onKindChange: (kind: ResultKindFilter) => void;
  filters: EventFilters;
  tags: Tag[];
  selectedTag: TagFilter | null;
  onSelectTag: (tag: TagFilter | null) => void;
  locationChip?: ReactNode;
  resultCount: number;
}) {
  const showEventFilters = kind !== "place";
  const { dateFilter, setDateFilter, openNowOnly, setOpenNowOnly } = filters;

  // "Maintenant" and the dates exclude each other: one answer to "quand ?".
  function toggleNow() {
    if (!openNowOnly) setDateFilter(ALL_EVENT_DATES);
    setOpenNowOnly(!openNowOnly);
  }
  function toggleDate(value: EventDateFilterValue) {
    setOpenNowOnly(false);
    setDateFilter(dateFilter.kind === value.kind ? ALL_EVENT_DATES : value);
  }
  function pickDate(value: EventDateFilterValue) {
    if (value.kind !== "all") setOpenNowOnly(false);
    setDateFilter(value);
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1 sm:flex-none">
          <KindFilter value={kind} onChange={onKindChange} />
        </div>
        <div className="shrink-0">
          <FiltersSheet filters={filters} showEventFilters={showEventFilters} resultCount={resultCount} />
        </div>
      </div>
      {/* Bleeds to the screen edges on a phone so it reads as swipeable. */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {locationChip && <div className="shrink-0">{locationChip}</div>}
        <QuickChip
          label={showEventFilters ? "Maintenant" : "Ouvert maintenant"}
          active={openNowOnly}
          onClick={toggleNow}
        />
        {showEventFilters &&
          TIME_CHIPS.map((chip) => (
            <QuickChip
              key={chip.kind}
              label={chip.label}
              active={dateFilter.kind === chip.kind}
              onClick={() => toggleDate({ kind: chip.kind })}
            />
          ))}
        <div className="shrink-0">
          <WhatFilter tags={tags} value={selectedTag} onChange={onSelectTag} />
        </div>
        {showEventFilters && (
          <div className="shrink-0">
            <DateFilter value={dateFilter} onChange={pickDate} calendarOnly />
          </div>
        )}
      </div>
    </div>
  );
}
