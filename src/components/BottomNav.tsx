"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.2 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10v9a1 1 0 0 0 1 1H9a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1h2.5a1 1 0 0 0 1-1v-9" />
    </svg>
  );
}

function MapIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.2 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 4.5 4 6.5v13l5-2 6 2 5-2v-13l-5 2-6-2Z" />
      <path d="M9 4.5v13" />
      <path d="M15 6.5v13" />
    </svg>
  );
}

function UserIcon({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.2 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

function CompassIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" fill={active ? "currentColor" : "none"} />
    </svg>
  );
}

function BookmarkIcon({ active }: { active: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}><path d="M6 4h12v17l-6-4-6 4V4Z" strokeLinejoin="round" /></svg>;
}

export function BottomNav() {
  const pathname = usePathname();
  // Same reasoning as Header's own early return — see there.
  if (pathname === "/landing" || pathname.startsWith("/dashboard")) return null;

  // Five tabs, one job each: what's on (Accueil), browse by kind
  // (Découvrir), where (Carte), kept (Favoris), you (Profil — a guest
  // profile with a sign-up prompt when logged out, not a bare login form).
  const items = [
    { href: "/", label: "Accueil", icon: HomeIcon },
    { href: "/discover", label: "Découvrir", icon: CompassIcon },
    { href: "/map", label: "Carte", icon: MapIcon },
    { href: "/favorites", label: "Favoris", icon: BookmarkIcon },
    { href: "/account", label: "Profil", icon: UserIcon },
  ];

  return (
    <nav
      // The device's own safe-area inset alone — it already covers the
      // home-indicator curve on modern iPhones/many Android phones, so
      // no extra hand-picked buffer on top of it (a prior +4/+8px made the
      // icons sit further from the bottom edge than the curve it was
      // meant to clear actually needs).
      className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200/80 bg-white/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      aria-label="Navigation principale"
    >
      <div className="mx-auto flex max-w-6xl">
        {items.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              title={item.label}
              className="relative flex min-h-[4.5rem] flex-1 flex-col items-center justify-center gap-1 transition-colors focus:outline-none focus-visible:bg-gray-50"
              aria-current={active ? "page" : undefined}
            >
              <span className={`relative grid h-8 min-w-12 place-items-center rounded-full transition-colors ${active ? "text-gray-900" : "text-gray-500"}`}>
                <Icon active={active} />
              </span>
              <span className={`text-[11px] leading-none ${active ? "font-semibold text-gray-900" : "font-medium text-gray-500"}`}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
