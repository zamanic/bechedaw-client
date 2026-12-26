import type { Metadata } from "next";
import { Suspense } from "react";
import { ShoppingBag } from "lucide-react";

import { CheckoutStepOne } from "@/components/checkout/checkout-step-one";
import { EmptyState } from "@/components/empty-state";
import { firstParam, type RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

/** Accepts both `?listing=` (local) and `?listingId=` (live-style query). */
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
  const listingId = firstParam(params.listing) || firstParam(params.listingId);

  if (!listingId) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Nothing to check out"
        description="Checkout opens from a listing's Buy now button. Browse the marketplace and pick something to buy first."
        actionLabel="Explore listings"
        actionHref="/browse"
      />
    );
  }

  return <CheckoutStepOne listingId={listingId} />;
}

function CheckoutSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="bc-shimmer h-4 w-32 rounded-full bg-muted" />
      <div className="bc-shimmer h-10 w-96 rounded-lg bg-muted" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="bc-shimmer h-80 rounded-2xl bg-muted" />
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
