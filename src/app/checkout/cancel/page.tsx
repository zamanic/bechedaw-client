import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, CreditCard, PackageSearch, ShieldCheck, XCircle } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Payment cancelled",
  robots: { index: false, follow: false },
};

/**
 * Where a gateway returns a buyer who backed out of the payment page.
 *
 * Nothing was charged and nothing changed on the order — it is still payable,
 * so the copy points straight back at the payment step rather than pretending
 * something failed.
 */
export default function CheckoutCancelPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<CancelSkeleton />}>
        <CancelView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CancelView({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireUser("/dashboard/user/orders");

  const params = await searchParams;
  const orderId = firstParam(params.orderId);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <span className="grid size-11 place-items-center rounded-2xl bg-amber-tint text-amber-ink ring-1 ring-amber/25">
          <XCircle className="size-5" aria-hidden />
        </span>
        <h1 className="bc-h2 mt-5 font-bold text-ink">Payment cancelled</h1>
        <div className="bc-body mt-3 text-muted-foreground">
          <p>
            You left the payment page before it finished, so nothing was charged and no order status
            changed. The order is still waiting for you.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {orderId ? (
              <Link
                href={`/checkout/${encodeURIComponent(orderId)}`}
                className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
              >
                <CreditCard className="size-4" aria-hidden />
                Try the payment again
              </Link>
            ) : (
              <Link
                href="/dashboard/user/orders"
                className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
              >
                <PackageSearch className="size-4" aria-hidden />
                Open my orders
              </Link>
            )}
            <Link
              href="/dashboard/user/orders"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
            >
              My orders
            </Link>
          </div>
        </div>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        <li className="flex items-start gap-2 rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-foreground/10">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
          Nothing is marked paid until the gateway confirms the charge to the server.
        </li>
        <li className="flex items-start gap-2 rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-foreground/10">
          <CreditCard className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
          Card, bKash and Nagad are all handled by the connected gateway — retry any time.
        </li>
      </ul>

      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to browsing
      </Link>
    </div>
  );
}

function CancelSkeleton() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="space-y-5 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <div className="bc-shimmer size-11 rounded-2xl bg-muted" />
        <div className="bc-shimmer h-7 w-52 rounded-lg bg-muted" />
        <div className="bc-shimmer h-4 w-full rounded-full bg-muted" />
        <div className="bc-shimmer h-11 w-56 rounded-lg bg-muted" />
      </div>
    </div>
  );
}
