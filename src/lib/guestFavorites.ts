"use client";

import { useSyncExternalStore } from "react";

/** Favorites of a visitor without an account, kept on this device. Saving
 * an event or following a place no longer needs a sign-up first; signing in
 * later moves them to the account (see GuestFavoritesSync). */
export type GuestFavoriteKind = "event" | "place";
type GuestFavorites = { event: string[]; place: string[] };

const STORAGE_KEY = "posto:guest-favorites";
const CHANGE_EVENT = "posto:guest-favorites-change";
const EMPTY: GuestFavorites = { event: [], place: [] };

let cachedRaw: string | null = null;
let cachedValue: GuestFavorites = EMPTY;

export function readGuestFavorites(): GuestFavorites {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    const parsed = raw ? JSON.parse(raw) : null;
    cachedValue = {
      event: Array.isArray(parsed?.event) ? parsed.event.filter((id: unknown) => typeof id === "string") : [],
      place: Array.isArray(parsed?.place) ? parsed.place.filter((id: unknown) => typeof id === "string") : [],
    };
    return cachedValue;
  } catch {
    // Private browsing or storage disabled: nothing saved, nothing broken.
    return EMPTY;
  }
}

function write(value: GuestFavorites) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Same as above.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function isGuestFavorite(kind: GuestFavoriteKind, id: string): boolean {
  return readGuestFavorites()[kind].includes(id);
}

/** Adds or removes; returns the new state (true = now a favorite). */
export function toggleGuestFavorite(kind: GuestFavoriteKind, id: string): boolean {
  const current = readGuestFavorites();
  const has = current[kind].includes(id);
  write({ ...current, [kind]: has ? current[kind].filter((x) => x !== id) : [id, ...current[kind]] });
  return !has;
}

export function clearGuestFavorites() {
  write(EMPTY);
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The guest favorites, live (other tabs included). Empty on the server. */
export function useGuestFavorites(): GuestFavorites {
  return useSyncExternalStore(subscribe, readGuestFavorites, () => EMPTY);
}
