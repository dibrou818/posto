import Link from "next/link";
import { MOODS, discoverHref } from "@/lib/discover";
import { MoodIcon } from "@/components/discover/MoodIcon";

/** The "envies" as one swipeable row of chips (home) or a two-column grid
 * of tiles (Découvrir). Plain links: each one opens its filtered list. */
export function MoodLinks({ layout }: { layout: "row" | "grid" }) {
  if (layout === "row") {
    return (
      <nav aria-label="Envies" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {MOODS.map((mood) => (
          <Link
            key={mood.key}
            href={discoverHref(mood.params)}
            className="flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-gray-100 px-3.5 text-sm font-medium whitespace-nowrap text-gray-900 transition-colors hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/30"
          >
            <span className="text-gray-600"><MoodIcon name={mood.icon} size={17} /></span>
            {mood.label}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
      {MOODS.map((mood) => (
        <Link
          key={mood.key}
          href={discoverHref(mood.params)}
          className="flex min-h-[4.75rem] flex-col justify-between gap-2 rounded-2xl bg-gray-100 p-3.5 transition-colors hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/30"
        >
          <span className="text-gray-900"><MoodIcon name={mood.icon} /></span>
          <span>
            <span className="block text-[15px] font-semibold leading-tight text-gray-900">{mood.label}</span>
            <span className="mt-0.5 block truncate text-xs text-gray-500">{mood.hint}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
