"use client";

/**
 * Custom hash scrolling for the marketing navbar.
 *
 * The app sets `scroll-behavior: smooth` globally, which fights a hand-driven
 * rAF curve. These helpers temporarily switch the root back to `auto`, run an
 * ease-in → elastic overshoot → settle curve, and give the landed section a
 * short spring entrance. Reduced motion gets an instant jump instead.
 */

export const FEATURED_SECTION_ID = "featured";

const SCROLL_MS = 3188; // 1875ms baseline, slowed another 70% (1.7x)
export const HASH_SCROLL_LOCK_MS = SCROLL_MS + 400;
const LANDING_CLASS = "bc-featured-land";
const LANDING_MS = 900;

let activeFrame = 0;
let landingTimer = 0;
let lastHandledAt = -Infinity;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Cubic ease-in for the first half, then a damped cosine settle with a small
 * overshoot. Starts slowly, arrives with momentum, overshoots ~15%, then
 * settles exactly on the target instead of snapping.
 */
function elasticInOut(t: number): number {
  const p = clamp(t, 0, 1);

  if (p < 0.5) {
    return 0.5 * Math.pow(p / 0.5, 3);
  }

  const phase = (p - 0.5) * 2;
  const amplitude = Math.pow(1 - phase, 3);
  return 0.5 + 0.5 * (1 - amplitude * Math.cos(phase * Math.PI * 3));
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function headerOffset(): number {
  const header = document.querySelector("header");
  return header?.getBoundingClientRect().height ?? 64;
}

function maxScroll(): number {
  const root = document.documentElement;
  return Math.max(0, root.scrollHeight - window.innerHeight);
}

function springLanding(element: HTMLElement): void {
  window.clearTimeout(landingTimer);
  element.classList.remove(LANDING_CLASS);
  // Force a reflow so re-triggering the class restarts the keyframes.
  void element.offsetWidth;
  element.classList.add(LANDING_CLASS);
  landingTimer = window.setTimeout(() => {
    element.classList.remove(LANDING_CLASS);
  }, LANDING_MS);
}

/** Scroll to an element with the custom elastic curve. */
export function scrollToElement(
  element: HTMLElement,
  { offset = 12, duration = SCROLL_MS }: { offset?: number; duration?: number } = {}
): void {
  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;
  const max = maxScroll();
  const target = clamp(
    element.getBoundingClientRect().top + window.scrollY - headerOffset() - offset,
    0,
    max
  );

  if (activeFrame) window.cancelAnimationFrame(activeFrame);
  root.style.scrollBehavior = "auto";

  const restore = () => {
    root.style.scrollBehavior = previousBehavior;
  };

  if (prefersReducedMotion()) {
    window.scrollTo(0, target);
    restore();
    return;
  }

  const startY = window.scrollY;
  const distance = target - startY;
  const startedAt = performance.now();

  const removeGestureListeners = () => {
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchstart", cancel);
    window.removeEventListener("keydown", cancel);
  };

  function cancel() {
    if (activeFrame) window.cancelAnimationFrame(activeFrame);
    activeFrame = 0;
    removeGestureListeners();
    restore();
    clearHashScrollLock();
  }

  // Let a real user gesture take over immediately.
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchstart", cancel, { passive: true });
  window.addEventListener("keydown", cancel);

  const step = (now: number) => {
    const progress = clamp((now - startedAt) / duration, 0, 1);
    const eased = elasticInOut(progress);
    window.scrollTo(0, clamp(startY + distance * eased, 0, max));

    if (progress < 1) {
      activeFrame = window.requestAnimationFrame(step);
      return;
    }

    activeFrame = 0;
    window.scrollTo(0, target);
    removeGestureListeners();
    restore();
    springLanding(element);
  };

  activeFrame = window.requestAnimationFrame(step);
}

/** True while a click on the current page is already driving the scroll. */
export function isHashScrollRecent(): boolean {
  // Keep the active-nav lock until the full (now slower) scroll has settled.
  return performance.now() - lastHandledAt < HASH_SCROLL_LOCK_MS;
}

/** Release the active-nav lock when a real user gesture cancels the scroll. */
export function clearHashScrollLock(): void {
  lastHandledAt = -Infinity;
}

/** Resolve a hash ('#featured') and scroll to its element. */
export function scrollToHash(hash: string): boolean {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return false;

  const element = document.getElementById(id);
  if (!element) return false;

  lastHandledAt = performance.now();
  scrollToElement(element);
  return true;
}

export function scrollToFeatured(): boolean {
  return scrollToHash(`#${FEATURED_SECTION_ID}`);
}
