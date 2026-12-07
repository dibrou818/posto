import type { MoodIcon as MoodIconName } from "@/lib/discover";

const PATHS: Record<MoodIconName, React.ReactNode> = {
  moon: <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />,
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  ticket: (
    <>
      <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4V7.5Z" />
      <path d="M14 6v12" strokeDasharray="2 2" />
    </>
  ),
  walk: (
    <>
      <circle cx="13" cy="4.5" r="1.8" />
      <path d="m9 21 2.5-6.5M15.5 21 13 15l-1.5-3.5L14 8l3 4h2.5M11.5 11.5 8 10l-2 3" />
    </>
  ),
  glass: (
    <>
      <path d="M6 4h12l-1.2 6.5a4.9 4.9 0 0 1-9.6 0L6 4Z" />
      <path d="M12 15.5V20M8.5 20h7M6.6 7.5h10.8" />
    </>
  ),
};

/** The small line icons of the Découvrir "envies". */
export function MoodIcon({ name, size = 20 }: { name: MoodIconName; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
