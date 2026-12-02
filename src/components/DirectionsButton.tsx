/** "Itinéraire" link, sits beside the Localisation heading so it reads as
 * "get there" right where the map is. */
export function DirectionsButton({ lat, lng, primary = false }: { lat: number; lng: number; primary?: boolean }) {
  return (
    <a
      href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-medium whitespace-nowrap transition-[transform,background-color] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-gray-900/15 ${primary ? "border-gray-900 bg-gray-900 text-white hover:bg-gray-800" : "border-transparent bg-gray-100 text-gray-900 hover:bg-gray-200"}`}
    >
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
        <path d="M17 3 3 8.5l5.5 2L10.5 17 17 3Z" strokeLinejoin="round" />
      </svg>
      Itinéraire
    </a>
  );
}
