"use client";

import { useCallback, useState } from "react";
import type { EventWithPlace } from "@/lib/queries";
import type { AccessValue } from "@/lib/access";
import { matchesBudgetFilter, type BudgetFilterValue } from "@/lib/budgetFilter";
import { matchesEventDateFilter, ALL_EVENT_DATES, type EventDateFilterValue } from "@/lib/eventDateFilter";
import { matchesAccessFilter, matchesDurationFilter, type DurationFilterValue } from "@/lib/exploreFilters";
import { eventEndDate, isEventHappeningNow, isEventOver } from "@/lib/eventSchedule";

/** All the hard filters of the explore screens (home and map) in one place,
 * so both apply exactly the same rules and the shared filter bar can read
 * and write the same state. "Hard" as in HomeExplorer's own comments: an
 * event that doesn't match is dropped, never replaced by a fallback.
 *
 * `moreCount` is what the "Filtres" chip counts: budget, duration and
 * access. "Maintenant" and the date have their own chips in the bar. */
export function useEventFilters(initial?: {
  date?: EventDateFilterValue;
  budget?: BudgetFilterValue | null;
  access?: AccessValue | null;
  openNow?: boolean;
}) {
  // `initial` seeds the state once (a Découvrir link like "Gratuit" or
  // "Ce soir"); after that the filter bar owns it.
  const [dateFilter, setDateFilter] = useState<EventDateFilterValue>(initial?.date ?? ALL_EVENT_DATES);
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilterValue | null>(initial?.budget ?? null);
  const [durationFilter, setDurationFilter] = useState<DurationFilterValue | null>(null);
  const [accessFilter, setAccessFilter] = useState<AccessValue | null>(initial?.access ?? null);
  const [openNowOnly, setOpenNowOnly] = useState(initial?.openNow ?? false);

  const matchesEvent = useCallback(
    (event: EventWithPlace) => {
      // The queries also return events already under way; one that has
      // really ended is never shown, whatever the filters.
      if (isEventOver(event.start_datetime, event.end_datetime, event.duration_minutes)) return false;
      if (openNowOnly && !isEventHappeningNow(event.start_datetime, event.end_datetime, event.duration_minutes)) {
        return false;
      }
      if (
        dateFilter.kind !== "all" &&
        !matchesEventDateFilter(
          event.start_datetime,
          dateFilter,
          new Date(),
          eventEndDate(event.start_datetime, event.end_datetime, event.duration_minutes),
        )
      ) {
        return false;
      }
      return (
        matchesBudgetFilter(event.price_cents, budgetFilter) &&
        matchesDurationFilter(event.duration_minutes, durationFilter) &&
        matchesAccessFilter(event.access, accessFilter)
      );
    },
    [openNowOnly, dateFilter, budgetFilter, durationFilter, accessFilter],
  );

  const moreCount = [budgetFilter, durationFilter, accessFilter].filter(Boolean).length;
  const activeCount = moreCount + (dateFilter.kind !== "all" ? 1 : 0) + (openNowOnly ? 1 : 0);

  const resetMore = useCallback(() => {
    setBudgetFilter(null);
    setDurationFilter(null);
    setAccessFilter(null);
  }, []);

  return {
    dateFilter,
    setDateFilter,
    budgetFilter,
    setBudgetFilter,
    durationFilter,
    setDurationFilter,
    accessFilter,
    setAccessFilter,
    openNowOnly,
    setOpenNowOnly,
    matchesEvent,
    moreCount,
    activeCount,
    resetMore,
  };
}

export type EventFilters = ReturnType<typeof useEventFilters>;
