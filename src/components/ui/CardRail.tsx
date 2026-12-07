import type { ReactNode } from "react";
import Link from "next/link";

/** A titled row of cards that scrolls sideways, bleeding to the screen
 * edges on a phone so it reads as swipeable; each card has a fixed width
 * so the next one peeks in. Used for "Pour vous" on the home page and the
 * suggestions at the bottom of an event page. */
export function CardRail({
  title,
  subtitle,
  children,
  id,
  href,
  actionLabel = "Tout voir",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode[];
  id: string;
  /** Where "Tout voir" leads: the full list behind this row. */
  href?: string;
  actionLabel?: string;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 id={id} className="min-w-0 truncate text-xl font-semibold tracking-tight text-gray-900">{title}</h2>
          {href && (
            <Link href={href} className="-my-2 -mr-1 flex min-h-11 shrink-0 items-center px-1 text-[15px] font-medium text-gray-500 transition-colors hover:text-gray-900 focus:outline-none focus-visible:rounded-full focus-visible:ring-2 focus-visible:ring-gray-900/20">
              {actionLabel}
            </Link>
          )}
        </div>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {children.map((child, i) => (
          <div key={i} className="w-[62%] max-w-64 shrink-0 snap-start sm:w-60">
            {child}
          </div>
        ))}
      </div>
    </section>
  );
}
