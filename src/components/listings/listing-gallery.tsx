"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";

import { ListingImage } from "./listing-image";

/**
 * Listing photo gallery. The seeded listings carry up to three images each, so
 * the main frame is a crossfade slideshow with a thumbnail rail beneath it — a
 * shopper can see every angle without leaving the page.
 */
export function ListingGallery({
  images,
  alt,
  fallbackSrc,
  tint,
}: {
  images: string[];
  alt: string;
  /** Domain-appropriate still used when a photo URL is missing or broken. */
  fallbackSrc?: string;
  /** Category tint class for the frame behind the photo. */
  tint?: string;
}) {
  const reduce = useReducedMotion();
  const gallery = Array.from(new Set(images.filter(Boolean))).slice(0, 6);
  const slides = gallery.length > 0 ? gallery : [""];
  const [active, setActive] = useState(0);
  const index = Math.min(active, slides.length - 1);

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "relative aspect-[16/10] w-full overflow-hidden rounded-2xl ring-1 ring-foreground/10",
          tint
        )}
      >
        <motion.div
          key={slides[index]}
          initial={reduce ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full"
        >
          <ListingImage
            src={slides[index]}
            alt={alt}
            priority
            fallbackSrc={index === 0 ? fallbackSrc : undefined}
          />
        </motion.div>
      </div>

      {slides.length > 1 ? (
        <div className="flex gap-3 overflow-x-auto pb-1" role="group" aria-label="Listing photos">
          {slides.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1} of ${slides.length}`}
              aria-current={i === index}
              className={cn(
                "relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl ring-1 transition",
                i === index
                  ? "ring-2 ring-emerald"
                  : "ring-foreground/10 hover:ring-foreground/30"
              )}
            >
              <ListingImage src={src} alt="" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
