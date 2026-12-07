"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { UserLocation } from "@/lib/usePlacesExplorer";
import { weatherKind } from "@/lib/weatherIcon";
import { fetchIpLocation } from "@/lib/ipGeolocation";
import { readUserLocation, writeUserLocation } from "@/lib/userLocationStore";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "denied" }
  | {
      status: "granted";
      city: string;
      temperatureC: number | null;
      weatherCode: number | null;
      isDay: boolean;
      // Set when this came from the IP fallback (see requestLocation) —
      // city-level accuracy at best, so the banner says so instead of
      // presenting it with the same confidence as real GPS.
      approximate: boolean;
    };

function LocationIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21s-7-6.5-7-11.5a7 7 0 0 1 14 0C19 14.5 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.2" />
    </svg>
  );
}

// Small, classic weather-icon set — one per WeatherKind, plus the day/night
// split for "clear" (the one condition where that distinction actually
// changes the icon people expect to see).
function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 18.5a4.5 4.5 0 0 1-.5-8.97 5.5 5.5 0 0 1 10.66-1.9A4 4 0 0 1 17 18.5H7Z" />
    </svg>
  );
}

function FogIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9.5h11M4 13.5h16M4 17.5h13" />
    </svg>
  );
}

function RainIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 15a4.5 4.5 0 0 1-.5-8.97 5.5 5.5 0 0 1 10.66-1.9A4 4 0 0 1 17 15H7Z" />
      <path d="M8 18.5 7 20.5M12 18.5l-1 2M16 18.5l-1 2" />
    </svg>
  );
}

function SnowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 15a4.5 4.5 0 0 1-.5-8.97 5.5 5.5 0 0 1 10.66-1.9A4 4 0 0 1 17 15H7Z" />
      <path d="M8 18v3M12 18v3M16 18v3M6.7 19.5 9.3 18M17.3 19.5 14.7 18" />
    </svg>
  );
}

function StormIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 14.5a4.5 4.5 0 0 1-.5-8.97 5.5 5.5 0 0 1 10.66-1.9A4 4 0 0 1 17 14.5H7Z" />
      <path d="m13 15-2.5 4h3L11 23" />
    </svg>
  );
}

/** Picks the small weather icon matching a WMO code + day/night — "clear"
 * is the only condition where that split actually changes which icon
 * people expect (sun vs. moon); every other condition looks the same
 * whatever the hour. */
function WeatherIcon({ code, isDay }: { code: number | null; isDay: boolean }) {
  const kind = weatherKind(code);
  if (kind === "clear") return isDay ? <SunIcon /> : <MoonIcon />;
  if (kind === "cloudy") return <CloudIcon />;
  if (kind === "fog") return <FogIcon />;
  if (kind === "rain") return <RainIcon />;
  if (kind === "snow") return <SnowIcon />;
  return <StormIcon />;
}

/** The top of a browsing screen, in the platform style: one quiet line with
 * where you are and the weather (tap to locate again), an optional item on
 * the right (the profile avatar), a large title, then `children` (the search
 * bar). It also locates the visitor on mount and reports it through
 * `onLocated` / `onCityResolved`. No photo: the content below is the color. */
export function LocationWeather({
  onLocated,
  onCityResolved,
  title,
  subtitle,
  leading,
  trailing,
  children,
}: {
  /** `approximate` is true for the IP fallback (city-level at best). */
  onLocated: (loc: UserLocation, approximate: boolean) => void;
  /** Fired once the city name resolves (or fails to), bundled with the same
   * coords — a separate callback rather than reusing `onLocated` so callers
   * needing the city (e.g. auto-filling a location filter) never have to
   * read back a possibly-stale `userLocation` from their own state. */
  onCityResolved?: (city: string | null, loc: UserLocation) => void;
  /** The large title under the location line. */
  title: ReactNode;
  /** One short line under the title (the product pitch on the home screen). */
  subtitle?: ReactNode;
  /** Replaces the location line's left side (a back link on a sub-screen);
   * the visitor is still located, for distances. */
  leading?: ReactNode;
  /** Shown at the right of the location line (the profile avatar). */
  trailing?: ReactNode;
  /** The search bar, under the title. */
  children?: ReactNode;
}) {
  const [state, setState] = useState<State>({ status: "idle" });

  // Shared by both the precise (GPS/Wi-Fi) path and the IP fallback below —
  // same "resolve a city name + weather for these coordinates" call either
  // way, just fed different coordinates and tagged with whether they're
  // approximate.
  async function resolveAndSetGranted(location: UserLocation, approximate: boolean, fallbackCity: string | null) {
    onLocated(location, approximate);
    try {
      const res = await fetch(`/api/location?lat=${location.lat}&lng=${location.lng}`);
      const data = await res.json();
      const city = typeof data.city === "string" ? data.city : fallbackCity;
      onCityResolved?.(city, location);
      // Shared with every other page that can locate the visitor (the
      // map's own locate button) — see userLocationStore.ts. Written once
      // resolved, not before, so a stored value always carries the best
      // city name actually known at the time.
      writeUserLocation({ lat: location.lat, lng: location.lng, city, approximate });
      setState({
        status: "granted",
        city: city ?? "Votre position",
        temperatureC: typeof data.temperatureC === "number" ? data.temperatureC : null,
        weatherCode: typeof data.weatherCode === "number" ? data.weatherCode : null,
        isDay: data.isDay !== false,
        approximate,
      });
    } catch {
      onCityResolved?.(fallbackCity, location);
      writeUserLocation({ lat: location.lat, lng: location.lng, city: fallbackCity, approximate });
      setState({
        status: "granted",
        city: fallbackCity ?? "Votre position",
        temperatureC: null,
        weatherCode: null,
        isDay: true,
        approximate,
      });
    }
  }

  // Locates the visitor as soon as the page opens: "what's on near me" is
  // the whole point of this screen, so waiting for a tap on a small button
  // left most visitors without distances. A position already found this
  // session (here or on the map) is reused; if it was only the IP guess and
  // the browser has since been allowed, the real position replaces it.
  // Refused or unavailable, the IP fallback and then the plain Lille list
  // take over (see tryIpFallback).
  useEffect(() => {
    const stored = readUserLocation();
    // Deferred a tick (react-hooks/set-state-in-effect): state is only set
    // from callbacks, never synchronously in the effect body.
    queueMicrotask(() => {
      if (!stored) {
        requestLocation();
        return;
      }
      setState({ status: "loading" });
      void resolveAndSetGranted({ lat: stored.lat, lng: stored.lng }, stored.approximate, stored.city);
      if (stored.approximate) {
        void navigator.permissions
          ?.query({ name: "geolocation" })
          .then((permission) => {
            if (permission.state === "granted") requestLocation();
          })
          .catch(() => {});
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The one real dead end this banner used to have: deny the browser's
  // permission prompt (or have no geolocation API at all — some in-app
  // browsers) and there was no second act, just a "denied" state stuck
  // until the visitor manually picked a city elsewhere on the page. IP-based
  // location is city-level at best, but "probably Lille" beats nothing.
  async function tryIpFallback() {
    const ipLocation = await fetchIpLocation();
    if (!ipLocation) {
      setState({ status: "denied" });
      return;
    }
    await resolveAndSetGranted({ lat: ipLocation.lat, lng: ipLocation.lng }, true, ipLocation.city);
  }

  function requestLocation() {
    if (!navigator.geolocation) {
      setState({ status: "loading" });
      void tryIpFallback();
      return;
    }

    setState({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: UserLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        void resolveAndSetGranted(location, false, null);
      },
      () => void tryIpFallback(),
      { timeout: 8000 },
    );
  }

  const placeLabel =
    state.status === "granted"
      ? state.city
      : state.status === "loading"
        ? "Localisation…"
        : state.status === "denied"
          ? "Activer la localisation"
          : "Autour de moi";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-3 sm:px-6 md:pt-6">
      <div className="flex min-h-11 items-center justify-between gap-3">
        {leading ?? (
          <button
            type="button"
            onClick={requestLocation}
            disabled={state.status === "loading"}
            title={state.status === "granted" && state.approximate ? "Position approximative · toucher pour préciser" : "Me localiser"}
            className="-ml-1 flex min-h-11 min-w-0 items-center gap-1.5 rounded-full px-1 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/20 disabled:opacity-70"
          >
            <span className="shrink-0 text-gray-900"><LocationIcon /></span>
            <span className="truncate text-gray-900">{placeLabel}</span>
            {state.status === "granted" && state.temperatureC !== null && (
              <span className="flex shrink-0 items-center gap-1 text-gray-500">
                <span aria-hidden="true">·</span>
                <WeatherIcon code={state.weatherCode} isDay={state.isDay} />
                <span className="tabular-nums">{Math.round(state.temperatureC)}°</span>
              </span>
            )}
          </button>
        )}
        {trailing}
      </div>
      <h1 className="posto-heading mt-1 text-[32px] leading-[1.1] tracking-[-0.02em] text-gray-900 sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-1.5 max-w-prose text-[15px] leading-snug text-gray-500 sm:text-base">{subtitle}</p>}
      {/* z-20: the search suggestions open over the content below. */}
      {children && <div className="relative z-20 mt-4">{children}</div>}
    </div>
  );
}
