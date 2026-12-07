import { startOfLocalDay } from "@/lib/dateRange";
import { isTonight, nightEnd } from "@/lib/eventDateFilter";
import { eventEndDate } from "@/lib/eventSchedule";

/** The moments the home feed groups events into, in display order. */
export type EventMoment = "now" | "today" | "tonight" | "tomorrow" | "weekend" | "week" | "later";

export const EVENT_MOMENT_LABELS: Record<EventMoment, string> = {
  now: "En ce moment",
  today: "Aujourd'hui",
  tonight: "Ce soir",
  tomorrow: "Demain",
  weekend: "Ce week-end",
  week: "Cette semaine",
  later: "Plus tard",
};

/** Which moment an event belongs to, seen from `now`. "Ce soir" is 17:00
 * to 05:00 (see isTonight); "Ce week-end" is Friday evening to Sunday,
 * after today and tomorrow. */
export function eventMoment(
  event: { start_datetime: string; end_datetime: string | null; duration_minutes: number | null },
  now: Date = new Date(),
): EventMoment {
  const start = new Date(event.start_datetime);
  const end = eventEndDate(event.start_datetime, event.end_datetime, event.duration_minutes);
  if (start <= now && end >= now) return "now";

  if (isTonight(start, now)) return "tonight";
  // Today's daytime, then tomorrow up to the end of its night.
  if (start < nightEnd(now, 1)) return "today";
  if (start < nightEnd(now, 2)) return "tomorrow";

  const today = startOfLocalDay(now);
  const day = start.getDay(); // 0 = Sunday
  const daysAhead = Math.round((startOfLocalDay(start).getTime() - today.getTime()) / 86_400_000);
  const isWeekendSlot = day === 6 || day === 0 || (day === 5 && start.getHours() >= 18);
  // The weekend ahead only: within the next 6 days, not one two weeks out.
  if (isWeekendSlot && daysAhead <= 6) return "weekend";
  if (daysAhead <= 7) return "week";
  return "later";
}

/** Splits an already time-sorted list into moment sections, keeping the
 * order inside each one and skipping empty moments. Sections come in the
 * order of their first event, so on a Monday "Cette semaine" (Tuesday to
 * Thursday) comes before "Ce week-end", and on a Friday after it. */
export function groupByMoment<T extends { start_datetime: string; end_datetime: string | null; duration_minutes: number | null }>(
  events: T[],
  now: Date = new Date(),
): { moment: EventMoment; label: string; events: T[] }[] {
  const buckets = new Map<EventMoment, T[]>();
  for (const event of events) {
    const moment = eventMoment(event, now);
    const list = buckets.get(moment);
    if (list) list.push(event);
    else buckets.set(moment, [event]);
  }
  // A Map keeps insertion order: the moment of the earliest event first.
  return [...buckets.keys()].map((moment) => ({
    moment,
    label: EVENT_MOMENT_LABELS[moment],
    events: buckets.get(moment)!,
  }));
}

export type EventWhenTone = "live" | "soon" | "neutral" | "past";

/** The short "when" badge of an event page, relative to now: "En cours",
 * "Commence dans 40 min", "Ce soir", "Demain", "Dans 3 jours"… More useful
 * than a generic "À venir", which every listed event already is. */
export function eventWhenLabel(
  event: { start_datetime: string; end_datetime: string | null; duration_minutes: number | null },
  now: Date = new Date(),
): { label: string; tone: EventWhenTone } {
  const start = new Date(event.start_datetime);
  const end = eventEndDate(event.start_datetime, event.end_datetime, event.duration_minutes);
  if (end < now) return { label: "Terminé", tone: "past" };
  if (start <= now) return { label: "En cours", tone: "live" };
  const minutes = Math.round((start.getTime() - now.getTime()) / 60_000);
  if (minutes <= 60) return { label: `Commence dans ${Math.max(1, minutes)} min`, tone: "soon" };
  if (isTonight(start, now)) return { label: "Ce soir", tone: "neutral" };
  if (start < nightEnd(now, 1)) return { label: "Aujourd'hui", tone: "neutral" };
  if (start < nightEnd(now, 2)) return { label: "Demain", tone: "neutral" };
  const days = Math.round((startOfLocalDay(start).getTime() - startOfLocalDay(now).getTime()) / 86_400_000);
  return { label: `Dans ${days} jours`, tone: "neutral" };
}
