"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Eye, MapPin } from "lucide-react";

import { ListingImage } from "@/components/listings/listing-image";
import { ConditionBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { gridItem } from "@/lib/motion/variants";
import { categoryTint, formatBDT, type Listing } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * One marketplace listing tile. Equal height in every grid (`h-full flex flex-col`),
 * a 4:3 photo, and the whole card is a link that lifts 4px on hover — the
 * `bc-card-hover` utility keeps the motion identical to the rest of the site.
 *
 * Assignment 10 §Home 2 requires: image, title, short description, price,
 * category, condition badge, seller location and a View Details action.
 */
export function ListingCard({
  listing,
  priority = false,
  fromHref,
  className,
}: {
  listing: Listing;
  priority?: boolean;
  /**
   * The `/listings?…` URL the visitor arrived from. Appended as `?from=` so the
   * details page can offer an exact "Back to results" that keeps every filter.
   */
  fromHref?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const href = fromHref
    ? `/listings/${listing.id}?from=${encodeURIComponent(fromHref)}`
    : `/listings/${listing.id}`;

  return (
    <motion.div
      variants={reduce ? undefined : gridItem}
      className={cn("h-full", className)}
    >
      <article className="bc-card-hover group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
        <Link
          href={href}
          className="relative block aspect-[4/3] w-full overflow-hidden"
          aria-label={`View details for ${listing.title}`}
        >
          <div className={cn("h-full w-full", categoryTint(listing.categoryName))}>
            <ListingImage
              src={listing.image}
              alt={listing.title}
              priority={priority}
              fallbackSrc={listing.images[1]}
            />
          </div>
          <span className="absolute left-3 top-3">
            <ConditionBadge condition={listing.condition} className="shadow-sm" />
          </span>
          {listing.isFeatured ? (
            <span className="absolute right-3 top-3 rounded-full bg-amber px-2.5 py-1 text-[11px] font-semibold text-[#1a1204] shadow-sm">
              Featured
            </span>
          ) : null}
        </Link>

        <div className="flex flex-1 flex-col p-4">
          <p className="text-xs font-medium text-emerald">{listing.categoryName}</p>
          <h3 className="bc-h3 mt-1 line-clamp-2 font-semibold text-ink">
            <Link href={href} className="hover:underline">
              {listing.title}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {listing.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" aria-hidden />
              {listing.location || "Bangladesh"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3.5" aria-hidden />
              {listing.views.toLocaleString("en-US")} views
            </span>
          </div>

          <div className="mt-auto flex items-end justify-between gap-3 pt-4">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Price</p>
              <p className="tnum font-heading text-xl font-bold text-ink">
                {formatBDT(listing.price)}
              </p>
            </div>
            <Link
              href={`/listings/${listing.id}`}
              className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
            >
              View Details
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </article>
    </motion.div>
  );
}
