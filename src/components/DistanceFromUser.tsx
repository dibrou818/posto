"use client";

import { useEffect, useState } from "react";
import { readUserLocation } from "@/lib/userLocationStore";
import { haversineKm, formatDistance } from "@/lib/distance";

/** "450 m" from the visitor, on pages rendered on the server (place and
 * event pages), which can't know where the visitor is. Reads the position
 * the home page or the map found this session; shows nothing without a
 * real GPS position, rather than a distance from a guessed one. */
export function DistanceFromUser({ lat, lng, prefix = "" }: { lat: number; lng: number; prefix?: string }) {
  const [km, setKm] = useState<number | null>(null);
  useEffect(() => {
    const stored = readUserLocation();
    if (!stored || stored.approximate) return;
    queueMicrotask(() => setKm(haversineKm(stored.lat, stored.lng, lat, lng)));
  }, [lat, lng]);
  if (km === null) return null;
  return (
    <span className="tabular-nums">
      {prefix}
      {formatDistance(km)}
    </span>
  );
}
