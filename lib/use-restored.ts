"use client";

import { useEffect, useEffectEvent } from "react";

// the back button can restore a page frozen mid-click, so pending buttons need a reset
export function useRestored(onRestore: () => void) {
  const restore = useEffectEvent(onRestore);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) restore();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);
}
