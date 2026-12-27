"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { addUsage, resetUsage, saveUsage } from "@/lib/usage";

const GUEST_PAGES = ["/", "/signup"];
const SAVE_EVERY_MS = 30_000;

/** Counts the time a logged-in user has the site open in front of them. */
export function UsageTimer() {
  const isGuest = GUEST_PAGES.includes(usePathname());

  useEffect(() => {
    if (isGuest || !isSupabaseConfigured) return;

    let last = performance.now();
    const tick = setInterval(() => {
      const now = performance.now();
      // The cap leaves out time the computer spent asleep.
      if (!document.hidden) addUsage(Math.min((now - last) / 1000, 2));
      last = now;
    }, 1000);
    const save = setInterval(saveUsage, SAVE_EVERY_MS);
    const saveWhenHidden = () => {
      if (document.hidden) saveUsage();
    };
    document.addEventListener("visibilitychange", saveWhenHidden);

    return () => {
      clearInterval(tick);
      clearInterval(save);
      document.removeEventListener("visibilitychange", saveWhenHidden);
      resetUsage(); // the next login may be someone else
    };
  }, [isGuest]);

  return null;
}
