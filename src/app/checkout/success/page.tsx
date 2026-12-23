import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageSearch } from "lucide-react";

import { PaymentResult } from "@/components/checkout/payment-result";
import { EmptyState } from "@/components/empty-state";
import { requireUser } from "@/lib/guards";
import { firstParam, type RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Payment result",
  robots: { index: false, follow: false },
};

/**
 * Where a gateway returns a buyer after a payment attempt.
 *
 * The query string is treated as a hint, never as proof: `PaymentResult`
 * re-verifies the Stripe session on the server and then reads the order's real
 * state from `GET /api/payments/verify`. Landing here does not mark anything
 * paid. SSLCommerz returns with only `?orderId=`, so `session_id` is optional.
 */
export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<ResultSkeleton />}>
        <SuccessView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SuccessView({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireUser("/dashboard/user/orders");

  const params = await searchParams;
  const orderId = firstParam(params.orderId);
  const sessionId = firstParam(params.session_id);

  if (!orderId) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="There is no order to confirm"
        description="This page confirms a payment that has just come back from a gateway. Open My Orders to review everything you have bought."
        actionLabel="My orders"
        actionHref="/dashboard/user/orders"
      />
    );
  }

  return <PaymentResult orderId={orderId} sessionId={sessionId} />;
}

function ResultSkeleton() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="space-y-5 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <div className="bc-shimmer size-11 rounded-2xl bg-muted" />
        <div className="bc-shimmer h-7 w-56 rounded-lg bg-muted" />
        <div className="bc-shimmer h-4 w-full rounded-full bg-muted" />
        <div className="bc-shimmer h-4 w-3/4 rounded-full bg-muted" />
      </div>
    </div>
  );
}
