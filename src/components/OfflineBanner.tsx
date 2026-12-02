"use client";

import { useEffect, useState } from "react";

/** Orange strip at the top while the device has no connection: what is on
 * screen may be out of date, and saving will fail until it comes back. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-50 bg-amber-100 px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 text-center text-sm font-medium text-amber-900"
    >
      Pas de connexion internet. Les informations affichées peuvent dater.
    </div>
  );
}
