"use client";

import { motion, useReducedMotion } from "framer-motion";

import { gridParent, viewportOnce } from "@/lib/motion/variants";
import type { Listing } from "@/lib/types";

import { ListingCard } from "./listing-card";

/**
 * Staggered results grid — the single place listing cards are laid out, so the
 * featured strip, the browse page and the related-items rail all read the same.
 */
export function ListingGrid({
  items,
  priorityCount = 0,
  fromHref,
}: {
  items: Listing[];
  /** Eager-load the first N photos (used by the six-card featured strip). */
  priorityCount?: number;
  /** `/listings?…` return URL handed to every card (browse page only). */
  fromHref?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      variants={reduce ? undefined : gridParent}
      initial={reduce ? undefined : "hidden"}
      whileInView={reduce ? undefined : "show"}
      viewport={viewportOnce}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((listing, index) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          priority={index < priorityCount}
          fromHref={fromHref}
        />
      ))}
    </motion.div>
  );
}

/** Layout-matched fallback so the grid does not jump when listings land. */
export function ListingGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
        >
          <div className="bc-shimmer aspect-[4/3] w-full bg-muted" />
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="bc-shimmer h-3 w-20 rounded-full bg-muted" />
            <div className="bc-shimmer h-5 w-4/5 rounded-md bg-muted" />
            <div className="bc-shimmer h-3 w-full rounded-md bg-muted" />
            <div className="bc-shimmer h-3 w-2/3 rounded-md bg-muted" />
            <div className="mt-auto flex items-end justify-between pt-4">
              <div className="bc-shimmer h-6 w-24 rounded-md bg-muted" />
              <div className="bc-shimmer h-7 w-24 rounded-lg bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
