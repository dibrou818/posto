"use client";

import { FormError } from "@/components/ui/FormError";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LoginPrompt } from "@/components/consumer/LoginPrompt";
import { toast } from "@/components/ui/Toaster";
import { toggleGuestFavorite, useGuestFavorites, type GuestFavoriteKind } from "@/lib/guestFavorites";

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
      <path d="M5 3.5h10a1 1 0 0 1 1 1v12l-6-3.6-6 3.6v-12a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
    </svg>
  );
}

/** The one "keep this" control shared by place pages (Suivre) and event
 * pages (Enregistrer) — same shape, same icon, same colours, so the two
 * read as the same gesture. A solid ink pill while there's something to
 * do (the page's one primary action), a gray pill once done. */
export function FavoriteActionButton({
  userId,
  active,
  labels,
  ariaLabels,
  prompt,
  onToggle,
  guestItem,
  tone = "primary",
}: {
  userId: string | null;
  active: boolean;
  labels: { off: string; on: string };
  ariaLabels: { off: string; on: string };
  prompt: { title: string; description: string };
  onToggle: (supabase: ReturnType<typeof createClient>, userId: string, active: boolean) => PromiseLike<{ error: unknown }>;
  /** What to keep on the device for a visitor without an account. Without
   * it, a signed-out tap opens the sign-in prompt as before. */
  guestItem?: { kind: GuestFavoriteKind; id: string };
  tone?: "primary" | "secondary";
}) {
  const [signedInOn, setOn] = useState(active);
  const guestFavorites = useGuestFavorites();
  const isGuest = !userId && guestItem !== undefined;
  const on = isGuest ? guestFavorites[guestItem.kind].includes(guestItem.id) : signedInOn;
  // Bumped each time the button turns on, to replay the small "pop" on its
  // icon (the key remounts it).
  const [popKey, setPopKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [promptOpen, setPromptOpen] = useState(false);
  const router = useRouter();

  async function toggle() {
    if (isGuest) {
      const nowOn = toggleGuestFavorite(guestItem.kind, guestItem.id);
      if (nowOn) setPopKey((key) => key + 1);
      toast(nowOn ? "Ajouté à vos favoris" : "Retiré de vos favoris", nowOn ? { label: "Voir", href: "/favorites" } : undefined);
      return;
    }
    if (!userId) {
      setPromptOpen(true);
      return;
    }
    // Optimistic: the button answers the tap immediately and is put back
    // only if the save fails — waiting on the network made it feel dead.
    const previous = on;
    setError(null);
    setOn(!previous);
    if (!previous) setPopKey((key) => key + 1);
    try {
      const result = await onToggle(createClient(), userId, previous);
      if (result.error) throw result.error;
      toast(previous ? "Retiré de vos favoris" : "Ajouté à vos favoris", previous ? undefined : { label: "Voir", href: "/favorites" });
      router.refresh();
    } catch {
      setOn(previous);
      setError("Impossible d’enregistrer ce changement. Réessayez.");
    }
  }

  return (
    <div className="flex min-w-0 flex-col items-start gap-2">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? ariaLabels.on : ariaLabels.off}
        className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-medium whitespace-nowrap transition-[transform,background-color,border-color] focus:outline-none focus-visible:ring-4 focus-visible:ring-gray-900/15 active:scale-[0.98] ${
          on
            ? "border-transparent bg-gray-100 text-gray-900 hover:bg-gray-200"
            : tone === "primary"
              ? "border-gray-900 bg-gray-900 text-white hover:bg-gray-800"
              : "border-transparent bg-gray-100 text-gray-900 hover:bg-gray-200"
        }`}
      >
        <span key={popKey} className={popKey > 0 ? "posto-pop" : undefined}>
          <BookmarkIcon filled={on} />
        </span>
        {on ? labels.on : labels.off}
      </button>
      {error && <FormError className="max-w-64">{error}</FormError>}
      {promptOpen && (
        <LoginPrompt title={prompt.title} description={prompt.description} onClose={() => setPromptOpen(false)} />
      )}
    </div>
  );
}
