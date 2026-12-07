import Link from "next/link";

/** The screen's one primary action on the browsing pages: switch to the map.
 * Floats bottom-center above the tab bar, like the "Carte" pill of the big
 * travel apps, so it is always one thumb away without taking a row. */
export function MapFab({ href = "/map", label = "Voir sur la carte" }: { href?: string; label?: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom)+0.75rem)] z-30 flex justify-center md:bottom-8">
      <Link
        href={href}
        className="pointer-events-auto inline-flex min-h-12 items-center gap-2 rounded-full bg-gray-900 px-5 text-sm font-semibold text-white shadow-[0_6px_20px_rgb(0_0_0/0.18)] transition-[transform,background-color] hover:bg-gray-800 active:scale-[0.97] focus:outline-none focus-visible:ring-4 focus-visible:ring-gray-900/25"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 4.5 4 6.5v13l5-2 6 2 5-2v-13l-5 2-6-2Z" />
          <path d="M9 4.5v13M15 6.5v13" />
        </svg>
        {label}
      </Link>
    </div>
  );
}
