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

/** Four featured / most-viewed approved listings — live's Featured finds strip. */
export async function FeaturedListings() {
  const featuredPage = await serverFetch<Page>(
    "/api/listings?featured=true&sort=popular&pageSize=4"
  );
  const featured = featuredPage?.data ?? [];
  const items =
    featured.length >= 4
      ? featured
      : (
          await serverFetch<Page>("/api/listings?sort=popular&pageSize=4")
        )?.data?.slice(0, 4) ?? featured;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={PackageOpen}
        title="No listings yet"
        description="Approved listings appear here the moment sellers publish them. Be the first to put something on the marketplace."
        actionLabel="Start selling"
        actionHref="/become-a-seller"
      />
    );
  }

  return <ListingGrid items={items} priorityCount={4} />;
}

export function FeaturedListingsSkeleton() {
  return <ListingGridSkeleton count={4} />;
}

/**
 * Genuine buyer reviews pulled from the three most-viewed listings. Reviews are
 * only readable per-listing, so this resolves the listings first and then reads
 * their reviews in parallel — never a fabricated quote. The home page shows the
 * lead review; the listing pages carry the full history.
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

/** Placeholder that matches the single pull-quote review band. */
export function HomeTestimonialsSkeleton() {
  return (
    <section className="bc-section bg-secondary/40">
      <div className="bc-shell">
        <div className="max-w-2xl space-y-3">
          <div className="bc-shimmer h-8 w-80 max-w-full rounded-lg" />
          <div className="bc-shimmer h-4 w-64 rounded-full" />
        </div>
        <div className="mt-10 rounded-2xl bg-card p-8 ring-1 ring-foreground/10 lg:p-12">
          <div className="bc-shimmer h-4 w-24 rounded-full" />
          <div className="mt-6 space-y-3">
            <div className="bc-shimmer h-8 w-full rounded-lg" />
            <div className="bc-shimmer h-7 w-9/12 rounded-lg" />
          </div>
          <div className="mt-6 bc-shimmer h-3 w-32 rounded-full" />
        </div>
      </div>
    </section>
  );
}
