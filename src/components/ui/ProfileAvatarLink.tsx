import Link from "next/link";

/** The round profile button at the top right of a phone screen (the desktop
 * header has its own). A letter when signed in, a person icon otherwise. */
export function ProfileAvatarLink({ initial }: { initial: string | null }) {
  return (
    <Link
      href="/account"
      aria-label="Profil"
      className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900/30 md:hidden ${initial ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}
    >
      {initial ?? (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      )}
    </Link>
  );
}
