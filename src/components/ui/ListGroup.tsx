import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/ui/icons";

/** A titled group of rows, the settings-list pattern of the platform apps:
 * one rounded container, thin separators, a chevron on each link. */
export function ListGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      {title && <h2 className="mb-2 px-1 text-sm font-medium text-gray-500">{title}</h2>}
      <div className="divide-y divide-gray-200 overflow-hidden rounded-2xl border border-gray-200 bg-white">{children}</div>
    </section>
  );
}

/** One row of a ListGroup: a small icon tile, a label, an optional detail
 * line and a trailing value, linking somewhere. */
export function ListRow({
  href,
  icon,
  label,
  detail,
  value,
  media,
}: {
  href: string;
  icon?: ReactNode;
  label: string;
  detail?: ReactNode;
  value?: string | number;
  /** A thumbnail shown instead of the icon tile (a place's photo). */
  media?: ReactNode;
}) {
  return (
    <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:bg-gray-50">
      {media ?? (
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-900">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-gray-900">{label}</span>
        {detail && <span className="block truncate text-sm text-gray-500">{detail}</span>}
      </span>
      {value !== undefined && <span className="shrink-0 text-[15px] text-gray-500 tabular-nums">{value}</span>}
      <ChevronRightIcon />
    </Link>
  );
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const ListIcons = {
  bookmark: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...stroke}><path d="M6 4h12v17l-6-4-6 4V4Z" /></svg>
  ),
  heart: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...stroke}><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" /></svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...stroke}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></svg>
  ),
  gear: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...stroke}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></svg>
  ),
  store: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...stroke}><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8M10 20v-4.5h4V20" /></svg>
  ),
  plus: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...stroke}><path d="M12 5v14M5 12h14" /></svg>
  ),
  megaphone: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...stroke}><path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1ZM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /></svg>
  ),
  compass: (
    <svg viewBox="0 0 24 24" width="17" height="17" {...stroke}><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></svg>
  ),
};
