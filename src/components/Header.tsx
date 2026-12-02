"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { buttonClass, segmentedItemClass, segmentedTrackClass } from "@/lib/ui";
import { Logo } from "@/components/Logo";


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
            <Link href="/" className={linkClass("/")} aria-current={pathname === "/" ? "page" : undefined}>
              Découvrir
            </Link>
            <Link href="/map" className={linkClass("/map")} aria-current={pathname.startsWith("/map") ? "page" : undefined}>
              Carte
            </Link>
            <Link href="/favorites" className={linkClass("/favorites")} aria-current={pathname.startsWith("/favorites") ? "page" : undefined}>
              Favoris
            </Link>
            {user && (
              <Link href="/account" className={linkClass("/account")} aria-current={pathname.startsWith("/account") ? "page" : undefined}>
                Mon compte
              </Link>
            )}
          </nav>
          {!user && (
            <>
              <Link href="/login" className="rounded-full px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900">
                Connexion
              </Link>
              <Link href="/signup" className={buttonClass("compact", "", "secondary")}>
                S’inscrire
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
