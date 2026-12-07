"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { segmentedItemClass, segmentedTrackClass } from "@/lib/ui";
import { Logo } from "@/components/Logo";


// Same destinations as the phone's tab bar; Profil sits apart as the avatar.
const NAV = [
  { href: "/", label: "Accueil" },
  { href: "/discover", label: "Découvrir" },
  { href: "/map", label: "Carte" },
  { href: "/favorites", label: "Favoris" },
];

export function Header({ user }: { user: User | null }) {
  const pathname = usePathname();
  // /landing is a walled-off page (see proxy.ts) with no way back into the
  // rest of the app on purpose — showing this nav here would undo that the
  // moment someone tapped "Accueil"/"Carte".
  if (pathname === "/landing" || pathname.startsWith("/dashboard")) return null;
  // The logo lives only in this header, and the header is desktop-only: on
  // mobile the bottom nav is the navigation, so there's no top bar at all.

  function linkClass(href: string) {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return segmentedItemClass(active, "inline-flex items-center px-4");
  }

  return (
    <header
      className="sticky top-0 z-40 hidden border-b border-gray-200 bg-white pt-[env(safe-area-inset-top)] md:block"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
        <Link
          href="/"
          aria-label="Posto, accueil"
          className="rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/20"
        >
          <Logo size={32} />
        </Link>
        <div className="flex items-center gap-3">
          <nav aria-label="Navigation principale" className={segmentedTrackClass}>
            {NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} className={linkClass(item.href)} aria-current={active ? "page" : undefined}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {/* Profil is the avatar, signed in or not: a guest lands on a
              profile page that invites them to create an account. */}
          <Link
            href="/account"
            aria-label="Profil"
            aria-current={pathname.startsWith("/account") ? "page" : undefined}
            className={`grid size-9 place-items-center rounded-full text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/30 ${user ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
          >
            {user ? (
              (user.email ?? "?").charAt(0).toUpperCase()
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
              </svg>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
