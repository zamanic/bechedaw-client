"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";

import { ListingImage } from "@/components/listings/listing-image";
import { buttonVariants } from "@/components/ui/button";
import { DURATION, EASE_OUT } from "@/lib/motion/variants";
import { HERO_SLIDES } from "@/lib/images";
import { cn } from "@/lib/utils";

const POINTS = ["Verified sellers", "Secure payments", "Moderated listings"] as const;

/**
 * Home hero. A three-slide story that rotates on a timer, pauses on hover and
 * is fully keyboard reachable. Under `prefers-reduced-motion` it shows a single
 * static slide with no auto-rotation.
 *
 * Assignment 10 §Home 1: banner + heading + description, primary CTA
 * "Start Selling", secondary CTA "Explore Listings".
 */
export function Hero() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((next: number) => {
    setIndex((next + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (reduce || paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [reduce, paused]);

  const slide = HERO_SLIDES[index];

  return (
    <section
      aria-label="Welcome to Bechedaw"
      className="relative overflow-hidden bg-nav text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div aria-hidden className="bc-grid absolute inset-0 opacity-[0.12]" />
      <div
        aria-hidden
        className="absolute -right-24 -top-24 size-[420px] rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--film-act-list), transparent 65%)" }}
      />

      <div className="bc-shell relative grid gap-10 py-14 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-20">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-bright ring-1 ring-inset ring-white/15">
            <ShieldCheck className="size-3.5" aria-hidden />
            Community buy &amp; sell, made trustworthy
          </span>

          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: DURATION.base, ease: EASE_OUT }}
            >
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-bright">
                {slide.eyebrow}
              </p>
              <h1 className="bc-h1 mt-3 font-bold text-white">{slide.title}</h1>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/75 sm:text-base">
                {slide.body}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/sell"
              className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 bg-amber px-5 text-[#1a1204] hover:bg-amber/85")}
            >
              Start Selling
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 gap-2 border-white/25 bg-white/5 px-5 text-white hover:border-white/50 hover:bg-white/10 hover:text-white"
              )}
            >
              Explore Listings
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
            {POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-emerald-bright" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl ring-1 ring-white/15">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={{ duration: DURATION.slow, ease: EASE_OUT }}
                className="absolute inset-0"
              >
                <ListingImage src={slide.image} alt={slide.alt} priority />
              </motion.div>
            </AnimatePresence>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-nav/70 via-transparent to-transparent"
            />
          </div>

          {!reduce ? (
            <div className="mt-4 flex items-center justify-center gap-2 lg:justify-start">
              {HERO_SLIDES.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show slide ${i + 1}: ${item.title}`}
                  aria-current={i === index}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === index ? "w-8 bg-amber" : "w-3 bg-white/30 hover:bg-white/50"
                  )}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
