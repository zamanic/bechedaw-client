"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { ListingImage } from "@/components/listings/listing-image";
import { categoryTileImage } from "@/lib/images";
import { gridItem, gridParent, viewportOnce } from "@/lib/motion/variants";
import { categoryTint, type Category } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * One category tile. Equal height everywhere (`h-full flex flex-col`) and the
 * whole tile is a link, so the /categories index and the category detail page's
 * sibling rail read identically to the listing grids.
 */
export function CategoryCard({ category, className }: { category: Category; className?: string }) {
  const reduce = useReducedMotion();
  const fallback = categoryTileImage(category.name);

  return (
    <motion.div variants={reduce ? undefined : gridItem} className={cn("h-full", className)}>
      <Link
        href={`/categories/${category.slug}`}
        className="bc-card-hover group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
      >
        <div
          className={cn(
            "relative block aspect-[16/10] w-full overflow-hidden",
            categoryTint(category.name)
          )}
        >
          <ListingImage
            src={category.image || fallback}
            alt={category.name}
            fallbackSrc={fallback}
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="bc-h3 font-semibold text-ink">{category.name}</h3>
            <span className="tnum shrink-0 rounded-full bg-emerald-tint px-2.5 py-1 text-xs font-semibold text-emerald">
              {category.listingCount} live
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {category.description || `Pre-owned ${category.name.toLowerCase()} from verified sellers.`}
          </p>

          <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-emerald">
            Browse {category.name}
            <ArrowRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

/** Staggered grid of category tiles — the same choreography as `ListingGrid`. */
export function CategoryGrid({
  categories,
  className,
}: {
  categories: Category[];
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      variants={reduce ? undefined : gridParent}
      initial={reduce ? undefined : "hidden"}
      whileInView={reduce ? undefined : "show"}
      viewport={viewportOnce}
      className={cn("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3", className)}
    >
      {categories.map((category) => (
        <CategoryCard key={category.id} category={category} />
      ))}
    </motion.div>
  );
}

/** Layout-matched fallback so the tile grid never jumps when data lands. */
export function CategoryGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
        >
          <div className="bc-shimmer aspect-[16/10] w-full bg-muted" />
          <div className="flex flex-1 flex-col gap-3 p-5">
            <div className="bc-shimmer h-5 w-32 rounded-md bg-muted" />
            <div className="bc-shimmer h-3 w-full rounded-md bg-muted" />
            <div className="bc-shimmer h-3 w-2/3 rounded-md bg-muted" />
            <div className="bc-shimmer mt-4 h-4 w-28 rounded-md bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
