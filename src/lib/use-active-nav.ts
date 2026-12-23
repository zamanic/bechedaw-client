"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { isHashScrollRecent } from "@/lib/motion/elastic-scroll";
import { isActivePath, PUBLIC_NAV } from "@/lib/nav";

function sectionLineTop(element: HTMLElement | null, activationLine: number): number {
  if (!element) return Infinity;
  return element.getBoundingClientRect().top + window.scrollY - activationLine;
}

/**
 * Active navbar item for the current route AND landing-page scroll position.
 *
 * Off `/`, this is just pathname matching. On `/`, the hero owns the underline
 * until the Categories section crosses the navbar, then How It Works takes over.
 * A clicked hash (or a hash arrived at from another route) is locked while the
 * elastic scroll runs, so Home can never flash back on mid-transition.
 */
export function useActiveNavHref(clickedHref: string | null): string {
  const pathname = usePathname();
  const [hashHref, setHashHref] = useState<string | null>(null);
  const [scrollHref, setScrollHref] = useState<string>("/");

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      if (!hash) {
        setHashHref(null);
        return;
      }
      const match = PUBLIC_NAV.find((item) => item.href.endsWith(hash));
      if (match) setHashHref(match.href);
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;

    let frame = 0;

    const update = () => {
      frame = 0;

      const locked = clickedHref ?? hashHref;
      if (locked?.startsWith("/#") && isHashScrollRecent()) return;

      const header = document.querySelector("header");
      const headerHeight = header?.getBoundingClientRect().height ?? 64;
      const activationLine = headerHeight + 12;
      const line = window.scrollY + activationLine;

      const categoriesTop = sectionLineTop(
        document.getElementById("categories"),
        activationLine
      );
      const howTop = sectionLineTop(
        document.getElementById("how-it-works"),
        activationLine
      );

      let next = "/";
      if (line >= howTop) next = "/#how-it-works";
      else if (line >= categoriesTop) next = "/#categories";

      setScrollHref(next);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname, clickedHref, hashHref]);

  /*
   * While a hash is locked, scroll updates are intentionally skipped. Once the
   * lock expires there may be no further scroll event, so force one recompute
   * — otherwise the underline can stay stale (e.g. Home after How It Works).
   */
  useEffect(() => {
    if (pathname !== "/") return;
    const locked = clickedHref ?? hashHref;
    if (!locked?.startsWith("/#")) return;

    /*
     * On a cross-route arrival the scroll starts only after the lets-scroll
     * film settles, so the lock can begin later than this effect. Wait until
     * the lock has actually been seen AND released, then force one recompute.
     */
    let sawLock = false;
    let stopPolling = 0;
    const poll = window.setInterval(() => {
      const locked = isHashScrollRecent();
      if (locked) sawLock = true;
      if (sawLock && !locked) {
        window.clearInterval(poll);
        window.clearTimeout(stopPolling);
        window.dispatchEvent(new Event("scroll"));
      }
    }, 100);

    stopPolling = window.setTimeout(() => window.clearInterval(poll), 10000);

    return () => {
      window.clearInterval(poll);
      window.clearTimeout(stopPolling);
    };
  }, [pathname, clickedHref, hashHref]);

  if (pathname !== "/") {
    return PUBLIC_NAV.find((item) => isActivePath(pathname, item.href))?.href ?? "/";
  }

  const locked = clickedHref ?? hashHref;
  if (locked?.startsWith("/#") && isHashScrollRecent()) return locked;
  return scrollHref;
}
