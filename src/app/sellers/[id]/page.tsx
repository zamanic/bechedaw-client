import type { Metadata } from "next";
import Link from "next/link";
import { cache, Suspense } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Eye,
  MapPin,
  Star,
  Store,
  User,
  type LucideIcon,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { ListingImage } from "@/components/listings/listing-image";
import { Reveal } from "@/components/home/reveal";
import { ConditionBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { API_URL } from "@/lib/server-api";
import {
  categoryTint,
  formatBDT,
  formatDate,
  initials,
  type SellerStorefront,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface SellerPageProps {
  params: Promise<{ id: string }>;
}

type SellerResult = { ok: true; data: SellerStorefront } | { ok: false; notFound: boolean };

/**
 * Public seller storefront — the "distinction" slice of the marketplace.
 *
 * The API only serves sellers whose `sellerStatus` is `approved`, so a pending
 * or banned account is indistinguishable from a missing one here: both are a
 * 404, and neither leaks the existence of the account.
 */
const loadSeller = cache(async (id: string): Promise<SellerResult> => {
  try {
    const res = await fetch(`${API_URL}/api/users/sellers/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    if (res.status === 404 || res.status === 400) return { ok: false, notFound: true };
    if (!res.ok) return { ok: false, notFound: false };
    const data = (await res.json()) as SellerStorefront;
    if (!data?.seller) return { ok: false, notFound: true };
    return { ok: true, data };
  } catch {
    return { ok: false, notFound: false };
  }
});

export async function generateMetadata({ params }: SellerPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await loadSeller(id);
  if (!result.ok) {
    return { title: result.notFound ? "Seller not found" : "Seller unavailable" };
  }

  const { seller, rating, listings } = result.data;
  const name = seller.businessName || seller.name;
  return {
    title: `${name} — seller storefront`,
    description:
      seller.businessDescription ||
      `${listings.length} live ${listings.length === 1 ? "listing" : "listings"} from ${name}, a verified Bechedaw seller${
        rating.count > 0 ? ` rated ${rating.average.toFixed(1)} out of 5 by ${rating.count} buyers` : ""
      }.`,
  };
}

export default function SellerPage({ params }: SellerPageProps) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<StorefrontSkeleton />}>
        <Storefront params={params} />
      </Suspense>
    </div>
  );
}

async function Storefront({ params }: SellerPageProps) {
  const { id } = await params;
  const result = await loadSeller(id);

  if (!result.ok) {
    return (
      <EmptyState
        icon={Store}
        title={result.notFound ? "This storefront isn't available" : "We couldn't load this storefront"}
        description={
          result.notFound
            ? "Only sellers approved by a Bechedaw administrator have a public storefront. The link may be out of date, or the account may no longer be selling."
            : "The marketplace service did not answer in time. Please try again in a moment while we reconnect."
        }
        actionLabel="Browse all listings"
        actionHref="/listings"
      />
    );
  }

  const { seller, rating, listings } = result.data;
  const name = seller.businessName || seller.name;
  const totalViews = listings.reduce((sum, listing) => sum + listing.views, 0);

  return (
    <div>
      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-emerald"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to listings
      </Link>

      <header className="mt-6 overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
        <div aria-hidden className="bc-grid h-24 bg-nav/95 sm:h-28" />

        <div className="flex flex-col gap-6 px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-wrap items-end gap-5">
            <span className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-emerald-tint font-heading text-2xl font-bold text-emerald ring-4 ring-card">
              {seller.image ? (
                <ListingImage src={seller.image} alt={name} fallbackIcon={User} />
              ) : (
                initials(name)
              )}
            </span>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h1 className="bc-h2 font-bold text-ink">{name}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-tint px-2.5 py-1 text-xs font-semibold text-emerald ring-1 ring-inset ring-emerald/20">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  Verified seller
                </span>
              </div>
              {seller.businessName && seller.name ? (
                <p className="mt-1 text-sm text-muted-foreground">Run by {seller.name}</p>
              ) : null}
            </div>
          </div>

          {seller.businessDescription ? (
            <p className="bc-body max-w-3xl text-muted-foreground">{seller.businessDescription}</p>
          ) : (
            <p className="bc-body max-w-3xl text-muted-foreground">
              {name} sells on Bechedaw with listings that passed moderation before going live.
            </p>
          )}

          <dl className="grid gap-4 sm:grid-cols-3">
            <StorefrontStat icon={Store} label="Live listings" value={String(listings.length)} />
            <StorefrontStat
              icon={Star}
              label={rating.count > 0 ? `Rating from ${rating.count} buyers` : "No reviews yet"}
              value={rating.count > 0 ? `${rating.average.toFixed(1)} / 5` : "—"}
            />
            <StorefrontStat
              icon={Eye}
              label="Listing views"
              value={totalViews.toLocaleString("en-US")}
            />
          </dl>

          {seller.createdAt ? (
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="size-4" aria-hidden />
              Selling on Bechedaw since {formatDate(seller.createdAt)}
            </p>
          ) : null}
        </div>
      </header>

      <section className="mt-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="bc-h2 font-bold text-ink">Listings from {name}</h2>
            <p className="bc-body mt-2 text-muted-foreground">
              Every item below is live right now. Prices are in Bangladeshi Taka and include the
              condition it is honestly listed as.
            </p>
          </div>
          <Link
            href="/listings"
            className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
          >
            Browse all listings
          </Link>
        </div>

        <div className="mt-8">
          {listings.length === 0 ? (
            <EmptyState
              icon={Store}
              title={`${name} has nothing listed at the moment`}
              description="When this seller publishes a new item it appears here straight away — saved searches and wishlist alerts will tell you the moment it does."
              actionLabel="Explore other listings"
              actionHref="/listings"
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => (
                <Reveal key={listing.id} className="h-full">
                  <article className="bc-card-hover group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
                    <Link
                      href={`/listings/${listing.id}`}
                      className="relative block aspect-[4/3] w-full overflow-hidden"
                      aria-label={`View details for ${listing.title}`}
                    >
                      <div
                        className={cn("h-full w-full", categoryTint(listing.categoryName))}
                      >
                        <ListingImage src={listing.image} alt={listing.title} />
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
                        <Link href={`/listings/${listing.id}`} className="hover:underline">
                          {listing.title}
                        </Link>
                      </h3>
                      <p className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3.5" aria-hidden />
                        {listing.location || "Bangladesh"}
                      </p>
                      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                        <p className="tnum font-heading text-xl font-bold text-ink">
                          {formatBDT(listing.price)}
                        </p>
                        <Link
                          href={`/listings/${listing.id}`}
                          className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StorefrontStat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-secondary/50 px-4 py-3 ring-1 ring-foreground/5">
      <dt className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </dt>
      <dd className="tnum mt-1 font-heading text-lg font-bold text-ink">{value}</dd>
    </div>
  );
}

function StorefrontSkeleton() {
  return (
    <div>
      <div className="bc-shimmer h-4 w-32 rounded-full bg-muted" />
      <div className="mt-6 rounded-2xl bg-card ring-1 ring-foreground/10">
        <div className="bc-shimmer h-24 rounded-t-2xl bg-muted sm:h-28" />
        <div className="space-y-4 px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex items-end gap-5">
            <div className="bc-shimmer size-24 rounded-2xl bg-muted ring-4 ring-card" />
            <div className="flex-1 space-y-2 pb-2">
              <div className="bc-shimmer h-6 w-56 rounded-md bg-muted" />
              <div className="bc-shimmer h-4 w-32 rounded-md bg-muted" />
            </div>
          </div>
          <div className="bc-shimmer h-4 w-full rounded-md bg-muted" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bc-shimmer h-20 rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
            <div className="bc-shimmer aspect-[4/3] w-full bg-muted" />
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div className="bc-shimmer h-3 w-20 rounded-full bg-muted" />
              <div className="bc-shimmer h-5 w-4/5 rounded-md bg-muted" />
              <div className="bc-shimmer mt-6 h-6 w-24 rounded-md bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
