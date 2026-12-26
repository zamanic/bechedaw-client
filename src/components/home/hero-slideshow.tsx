"use client";

import { useEffect, useState } from "react";

import { HERO_SLIDES } from "@/lib/images";
import { cn } from "@/lib/utils";

const ROTATE_MS = 4500;

/**
 * Rotating hero photographs. The first slide paints identically on the server
 * and on the client (index 0, opacity 100), so there is no hidden state; the
 * cross-fade only runs once the runtime is present. Rotation pauses while the
 * pointer or keyboard focus is inside the slideshow, and reduced-motion users
 * always keep the first slide. Dots are clickable so any slide is one tap away.
 */
export function HeroSlideshow() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced || paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [reduced, paused]);

  return (
    <div
      className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl ring-1 ring-white/15"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {HERO_SLIDES.map((slide, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={slide.src}
          src={slide.src}
          alt={i === index ? slide.alt : ""}
          aria-hidden={i !== index}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            i === index ? "opacity-100" : "opacity-0"
          )}
        />
      ))}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-nav/60 px-2.5 py-1.5 ring-1 ring-white/10 backdrop-blur-sm">
        {HERO_SLIDES.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            aria-label={`Show image ${i + 1} of ${HERO_SLIDES.length}`}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:opacity-70",
              i === index ? "w-5 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
            )}
          />
        ))}
      </div>
    </div>
  );
}
