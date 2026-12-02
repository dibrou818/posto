"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ToastMessage = { id: number; text: string; action?: { label: string; href: string } };

const EVENT = "posto:toast";
let nextId = 1;

/** Shows a short confirmation ("Ajouté à vos favoris") for 2 seconds, with an
 * optional link ("Voir"). Call it from any client component; <Toaster /> in
 * the root layout displays it. */
export function toast(text: string, action?: ToastMessage["action"]) {
  window.dispatchEvent(new CustomEvent<ToastMessage>(EVENT, { detail: { id: nextId++, text, action } }));
}

export function Toaster() {
  const [message, setMessage] = useState<ToastMessage | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function show(event: Event) {
      const detail = (event as CustomEvent<ToastMessage>).detail;
      setMessage(detail);
      clearTimeout(timer);
      // A little longer when there's something to tap.
      timer = setTimeout(() => setMessage(null), detail.action ? 3500 : 2000);
    }
    window.addEventListener(EVENT, show);
    return () => {
      window.removeEventListener(EVENT, show);
      clearTimeout(timer);
    };
  }, []);

  return (
    // Above the bottom nav on phones, bottom-right corner on larger screens.
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-50 flex justify-center md:inset-x-auto md:right-6 md:bottom-6"
    >
      {message && (
        <div
          key={message.id}
          className="posto-fade-in pointer-events-auto flex max-w-full items-center gap-4 rounded-full bg-gray-900 py-2.5 pr-2.5 pl-5 text-sm text-white"
        >
          <span className="min-w-0 truncate">{message.text}</span>
          {message.action && (
            <Link
              href={message.action.href}
              className="shrink-0 rounded-full px-3 py-1 font-semibold underline-offset-2 hover:underline"
            >
              {message.action.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
