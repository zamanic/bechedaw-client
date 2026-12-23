import { PackageOpen } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Testimonials, type TestimonialItem } from "@/components/home/landing-sections";
import { ListingGrid, ListingGridSkeleton } from "@/components/listings/listing-grid";
import { serverFetch } from "@/lib/server-api";
import type { Listing, ListingDetail } from "@/lib/types";

/**
 * Home data layer. Each fetcher is its own async server component so the page
 * can stream it behind a `<Suspense>` boundary — `cacheComponents: true` rejects
 * an uncached fetch during prerender, and a slow Atlas read must never hold the
 * hero back.
 */

interface Page {
  data: Listing[];
}

/** Six most-viewed approved listings — the storefront's proof of life. */
export async function FeaturedListings() {
  const page = await serverFetch<Page>("/api/listings?sort=popular&pageSize=6");
  const items = page?.data ?? [];

  if (items.length === 0) {
    return (
      <EmptyState
        icon={PackageOpen}
        title="No listings yet"
        description="Approved listings appear here the moment sellers publish them. Be the first to put something on the marketplace."
        actionLabel="Start selling"
        actionHref="/sell"
      />
    );
  }

  return <ListingGrid items={items} priorityCount={6} />;
}

export function FeaturedListingsSkeleton() {
  return <ListingGridSkeleton count={6} />;
}

/**
 * Genuine buyer reviews pulled from the three most-viewed listings. Reviews are
 * only readable per-listing, so this resolves the listings first and then reads
 * their reviews in parallel — never a fabricated quote.
 */
export async function HomeTestimonials() {
  const page = await serverFetch<Page>("/api/listings?sort=popular&pageSize=3");
  const seeds = page?.data ?? [];
  if (seeds.length === 0) return null;

  const details = await Promise.all(
    seeds.map((seed) => serverFetch<ListingDetail>(`/api/listings/${seed.id}`))
  );

  const items: TestimonialItem[] = details
    .flatMap((detail) => detail?.reviews ?? [])
    .filter((review) => review.comment.trim().length > 0)
    .slice(0, 6)
    .map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      buyerName: "Verified buyer",
    }));

  return <Testimonials items={items} />;
}

/** Placeholder that matches the three-card testimonial band. */
export function HomeTestimonialsSkeleton() {
  return (
    <section className="bc-section bg-secondary/40">
      <div className="bc-shell">
        <div className="max-w-2xl space-y-3">
          <div className="bc-shimmer h-3 w-28 rounded-full" />
          <div className="bc-shimmer h-7 w-72 rounded-lg" />
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
              <div className="bc-shimmer h-4 w-24 rounded-full" />
              <div className="mt-4 space-y-2">
                <div className="bc-shimmer h-3 w-full rounded-full" />
                <div className="bc-shimmer h-3 w-11/12 rounded-full" />
                <div className="bc-shimmer h-3 w-8/12 rounded-full" />
              </div>
              <div className="mt-5 bc-shimmer h-3 w-32 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
