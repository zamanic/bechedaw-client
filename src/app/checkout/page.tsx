import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, PackageSearch, ShieldCheck, ShoppingBag } from "lucide-react";

import { CheckoutForm } from "@/components/checkout/checkout-form";
import { EmptyState } from "@/components/empty-state";
import { ListingImage } from "@/components/listings/listing-image";
import { ConditionBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/guards";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import { formatBDT, type ListingDetail } from "@/lib/types";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

/**
 * Step one of buying: confirm the delivery details and create the order.
 *
 * The listing is re-read from the API rather than trusted from the query
 * string — `?listing=` only says *which* item, never its price or availability.
 * Anything not currently buyable is answered with an honest empty state.
 */
export default function CheckoutPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<CheckoutSkeleton />}>
        <CheckoutView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CheckoutView({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const listingId = firstParam(params.listing);

  if (!listingId) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Nothing to check out"
        description="Checkout opens from a listing's Buy now button. Browse the marketplace and pick something to buy first."
        actionLabel="Explore listings"
        actionHref="/listings"
      />
    );
  }

  const user = await requireUser(`/checkout?listing=${encodeURIComponent(listingId)}`);

  const detail = await serverFetch<ListingDetail>(`/api/listings/${encodeURIComponent(listingId)}`, {
    auth: true,
  });
  const listing = detail?.listing ?? null;

  if (!listing) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="We could not load that listing"
        description="It may have been sold or taken down since you opened it. Browse the marketplace for something similar."
        actionLabel="Browse listings"
        actionHref="/listings"
      />
    );
  }

  if (listing.sellerId === user.id) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="This is your own listing"
        description="You cannot buy your own item. Manage it from your seller dashboard, or add another listing."
        actionLabel="Manage my listings"
        actionHref="/dashboard/seller/listings"
      />
    );
  }

  if (listing.status !== "active") {
    return (
      <EmptyState
        icon={PackageSearch}
        title="This listing is no longer available"
        description="It has been sold, is under review, or was withdrawn by the seller. Browse the marketplace for something similar."
        actionLabel="Browse listings"
        actionHref="/listings"
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Link
        href={`/listings/${listing.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-emerald"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to listing
      </Link>

      <div>
        <p className="bc-eyebrow">Checkout · Step 1 of 2</p>
        <h1 className="bc-h1 mt-3 font-bold text-ink">Where should it go?</h1>
        <p className="bc-body mt-3 max-w-2xl text-muted-foreground">
          Confirm your delivery details and place the order. Payment is the next step — nothing is
          charged until you choose a method.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
          <CheckoutForm listingId={listing.id} defaultAddress={user.address} />
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="font-heading font-semibold text-ink">Order summary</h2>

            <div className="mt-4 flex items-center gap-4">
              <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                <ListingImage src={listing.image} alt={listing.title} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{listing.title}</p>
                <div className="mt-2">
                  <ConditionBadge condition={listing.condition} />
                </div>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-border/70 pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Item price</dt>
                <dd className="font-medium text-ink tabular-nums">{formatBDT(listing.price)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="text-right font-medium text-ink">Agreed with the seller</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-border/70 pt-4">
              <span className="font-medium text-ink">Total</span>
              <span className="font-heading text-xl font-bold text-ink tabular-nums">
                {formatBDT(listing.price)}
              </span>
            </div>
          </div>

          <p className="flex items-start gap-2 rounded-2xl bg-emerald-tint px-4 py-3 text-sm text-emerald">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
            Bechedaw takes the price from the listing record, so the amount can never be changed in
            the browser.
          </p>
        </aside>
      </div>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="bc-shimmer h-4 w-32 rounded-full bg-muted" />
      <div className="space-y-3">
        <div className="bc-shimmer h-3 w-40 rounded-full bg-muted" />
        <div className="bc-shimmer h-9 w-72 rounded-lg bg-muted" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="bc-shimmer h-80 rounded-2xl bg-muted" />
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
