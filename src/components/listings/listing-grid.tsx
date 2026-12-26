"use client";

import type { Listing } from "@/lib/types";
import { cn } from "@/lib/utils";

import { ListingCard } from "./listing-card";

/**
 * Results grid — the single place listing cards are laid out, so the featured
 * strip, the browse page and the related-items rail all read the same.
 *
 * The grid is a plain element: cards paint visible from the first frame (no
 * JavaScript-gated opacity, no scroll observer) and only their hover lift moves.
 */
export function ListingGrid({
  items,
  priorityCount = 0,
  fromHref,
  compact = false,
}: {
  items: Listing[];
  /** Eager-load the first N photos (used by the featured strip). */
  priorityCount?: number;
  /** `/listings?…` return URL handed to every card (browse page only). */
  fromHref?: string;
  /** Home preview tiles: no description or view count. */
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-5 sm:grid-cols-2",
        compact ? "lg:grid-cols-[1.28fr_1fr_1fr] lg:items-start" : "lg:grid-cols-3"
      )}
    >
      {items.map((listing, index) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          priority={index < priorityCount}
          fromHref={fromHref}
          compact={compact}
        />
      ))}
    </div>
  );
}

/** Layout-matched fallback so the grid never jumps when results land. */
export function ListingGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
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
            <div className="mt-4 flex items-center justify-between">
              <div className="bc-shimmer h-6 w-24 rounded-md bg-muted" />
              <div className="bc-shimmer h-8 w-28 rounded-md bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
