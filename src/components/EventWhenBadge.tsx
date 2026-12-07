"use client";

import { useEffect, useState } from "react";
import { eventWhenLabel, type EventWhenTone } from "@/lib/eventMoment";

const TONE_CLASS: Record<EventWhenTone, string> = {
  live: "bg-green-100 text-green-800",
  soon: "bg-amber-100 text-amber-800",
  neutral: "bg-gray-100 text-gray-900",
  past: "bg-gray-100 text-gray-500",
};

/** "En cours", "Ce soir", "Demain"… Computed in the browser, in the
 * visitor's own time zone and clock, so it can't disagree with the server's;
 * it appears right after hydration and refreshes every minute. */
export function EventWhenBadge({
  start,
  end,
  durationMinutes,
}: {
  start: string;
  end: string | null;
  durationMinutes: number | null;
}) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    queueMicrotask(() => setNow(new Date()));
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  if (!now) return null;
  const { label, tone } = eventWhenLabel(
    { start_datetime: start, end_datetime: end, duration_minutes: durationMinutes },
    now,
  );
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${TONE_CLASS[tone]}`}>
      {tone === "live" && <span aria-hidden="true" className="size-1.5 rounded-full bg-green-600" />}
      {label}
    </span>
  );
}
