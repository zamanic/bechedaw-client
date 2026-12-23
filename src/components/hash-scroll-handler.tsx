"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { isHashScrollRecent, scrollToHash } from "@/lib/motion/elastic-scroll";

/**
 * Runs the elastic hash scroll after a client-side route change (for example
 * /listings -> /#featured) and on a direct URL load with a hash.
 *
 * The navbar deliberately uses `router.push(..., { scroll: false })` so Next
 * does not pre-empt us with its own instant hash jump. This handler polls until
 * the target's position stops moving — a streamed section (featured listings,
 * testimonials) grows the page after hydration, and the first scroll would
 * otherwise land far short of the anchor.
 */
export function HashScrollHandler() {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let stableKey = "";
    let stableCount = 0;
    let ticks = 0;
    let done = false;

    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };

    const tick = () => {
      if (cancelled || done) return;

      const hash = window.location.hash;
      if (!hash) {
        stop();
        return;
      }

      // A same-page navbar click already owns this scroll.
      if (isHashScrollRecent()) {
        done = true;
        stop();
        return;
      }

      const id = decodeURIComponent(hash.slice(1));
      const element = document.getElementById(id);
      ticks += 1;

      if (!element) {
        stableKey = "";
        stableCount = 0;
        if (ticks > 120) stop();
        return;
      }

      const key = `${document.documentElement.scrollHeight}:${Math.round(
        element.getBoundingClientRect().top + window.scrollY
      )}`;

      if (key === stableKey) stableCount += 1;
      else {
        stableKey = key;
        stableCount = 0;
      }

      // ~480ms of unchanged layout, with a hard cap for slow/streaming pages.
      if (stableCount >= 6 || ticks > 120) {
        done = true;
        scrollToHash(hash);
        stop();
      }
    };

    const start = () => {
      stop();
      stableKey = "";
      stableCount = 0;
      ticks = 0;
      done = false;
      timer = window.setInterval(tick, 80);
    };

    start();
    window.addEventListener("hashchange", start);

    return () => {
      cancelled = true;
      stop();
      window.removeEventListener("hashchange", start);
    };
  }, [pathname]);

  return null;
}
