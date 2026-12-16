"use client";

import { useEffect, useState } from "react";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

export const LOADER_SEEN_KEY = "ichab-loaded";

/**
 * Intro screen, shown once per browser session. An inline script in the
 * locale layout marks <html class="ichab-seen"> before first paint when the
 * session has already seen it, and CSS hides the overlay — so later pages
 * never flash it. The page renders underneath the overlay the whole time.
 */
export function AppLoader({ children }: { children: React.ReactNode }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(LOADER_SEEN_KEY)) setShow(false);
    } catch { /* storage blocked: just play it */ }
  }, []);

  const done = () => {
    try { sessionStorage.setItem(LOADER_SEEN_KEY, "1"); } catch { /* ignore */ }
    setShow(false);
  };

  return (
    <>
      {show && <LoadingScreen onComplete={done} />}
      {children}
    </>
  );
}
