"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Keeps a page's main action in reach on a phone. `children` render in
 * place (the page's own action row); once that row has scrolled up out of
 * view, a bar with `floating` slides in above the bottom nav. Keep
 * `floating` stateless (a link, a summary line): it is a second copy, so a
 * toggle in it would drift from the one in `children`. Phones only: on
 * larger screens the page fits its actions in view. */
export function FloatingActions({ children, floating }: { children: ReactNode; floating: ReactNode }) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Only once it has gone up past the top, not while still below.
      setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(anchor);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={anchorRef}>{children}</div>
      <div
        inert={!show}
        className={`fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 border-t border-gray-200 bg-white px-4 py-2.5 transition-[opacity,transform] duration-200 motion-reduce:transition-none md:hidden ${
          show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-3">{floating}</div>
      </div>
    </>
  );
}
