"use client";

import Link from "next/link";
import { ArrowRight, Eye, MapPin } from "lucide-react";

import { ListingImage } from "@/components/listings/listing-image";
import { WishlistButton } from "@/components/listings/wishlist-button";
import { ConditionBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { categoryTint, formatBDT, type Listing } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * One marketplace listing tile. Equal height in every grid (`h-full flex flex-col`),
 * a 4:3 photo, and the whole card is a link that lifts 4px on hover — the
 * `bc-card-hover` utility keeps the motion identical to the rest of the site.
 *
 * `compact` drops the description and view count for the home page's three-card
 * preview strip; the browse grid keeps every field.
 *
 * Assignment 10 §Home 2 requires: image, title, short description, price,
 * category, condition badge, seller location and a View Details action.
 */
/**
 * Short description for the card: capped near two lines at the narrowest card
 * width, so the two-line clamp never has to hide a third line.
 */
function cardSummary(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 84) return clean;
  const cut = clean.slice(0, 82);
  const at = cut.lastIndexOf(" ");
  const head = (at > 48 ? cut.slice(0, at) : cut).replace(/[\s,.;:—–-]+$/, "");
  return `${head}…`;
}

export function ListingCard({
  listing,
  priority = false,
  fromHref,
  compact = false,
  className,
}: {
  listing: Listing;
  priority?: boolean;
  /**
   * The `/listings?…` URL the visitor arrived from. Appended as `?from=` so the
   * details page can offer an exact "Back to results" that keeps every filter.
   */
  fromHref?: string;
  /** Three-card home preview: no description or view count. */
  compact?: boolean;
  className?: string;
}) {
  const href = fromHref
    ? `/listings/${listing.id}?from=${encodeURIComponent(fromHref)}`
    : `/listings/${listing.id}`;

  return (
    <div className={cn("h-full", className)}>
      <article className="bc-card-hover group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <Link
            href={href}
            className="block h-full w-full"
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
              <span className="absolute left-3 top-14 rounded-full bg-amber px-2.5 py-1 text-[11px] font-semibold text-on-amber shadow-sm">
                Featured
              </span>
            ) : null}
          </Link>
          <WishlistButton listingId={listing.id} iconOnly />
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex-1">
            <p className="text-xs font-medium text-emerald">{listing.categoryName}</p>
            <h3 className="bc-h3 mt-1 line-clamp-2 font-semibold text-ink">
              <Link href={href} className="hover:underline">
                {listing.title}
              </Link>
            </h3>
            {compact ? null : (
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {cardSummary(listing.description)}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden />
                {listing.location || "Bangladesh"}
              </span>
              {compact ? null : (
                <span className="inline-flex items-center gap-1">
                  <Eye className="size-3.5" aria-hidden />
                  {listing.views.toLocaleString("en-US")} views
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Price</p>
              <p className="tnum font-heading text-xl font-bold text-ink">
                {formatBDT(listing.price)}
              </p>
            </div>
            <Link
              href={`/listings/${listing.id}`}
              className={cn(buttonVariants(), "h-11 gap-1.5 px-4")}
            >
              View Details
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
