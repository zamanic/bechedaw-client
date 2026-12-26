import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, MapPin, PackageSearch, ShieldCheck } from "lucide-react";

import { PayNow } from "@/components/checkout/pay-now";
import { EmptyState } from "@/components/empty-state";
import { ListingImage } from "@/components/listings/listing-image";
import { ReceiptDownload } from "@/components/receipt-download";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { dashboardPathFor } from "@/lib/nav";
import { serverFetch } from "@/lib/server-api";
import {
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
  formatBDT,
  formatDate,
  orderCode,
  type OrderDetail,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

/** Live-parity order receipt view at `/orders/[orderId]`. */
export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<OrderSkeleton />}>
        <OrderView params={params} />
      </Suspense>
    </div>
  );
}

async function OrderView({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("/dashboard/user/orders");
  const { id } = await params;

  const detail = await serverFetch<OrderDetail>(`/api/orders/${encodeURIComponent(id)}`, {
    auth: true,
  });
  const order = detail?.order ?? null;
  const backHref = dashboardPathFor(user.role);

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <BackLink href={backHref} />
        <EmptyState
          icon={PackageSearch}
          title="Order not found"
          description="This order does not exist, or it belongs to another account."
          actionLabel="Back to dashboard"
          actionHref={backHref}
        />
      </div>
    );
  }

  const paid = order.paymentStatus === "paid";
  const closed = order.status === "cancelled" || order.status === "refunded";
  const canPay = !paid && !closed && order.buyerId === user.id;
  const statusLabel = ORDER_STATUS_LABEL[order.status] ?? order.status;
  const paymentLabel = paid ? "Paid" : PAYMENT_STATUS_LABEL[order.paymentStatus] ?? order.paymentStatus;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <BackLink href={backHref} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-emerald uppercase">
            Order {orderCode(order.id)}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Order details</h1>
          <p className="mt-2 text-sm text-muted-foreground">Placed {formatDate(order.createdAt)}</p>
        </div>
        {paid ? (
          <ReceiptDownload orderId={order.id} label="Print / Download receipt" />
        ) : (
          <span className="rounded-full bg-amber-tint px-3 py-1.5 text-xs font-medium text-amber-ink">
            Receipt available after payment
          </span>
        )}
      </div>

      <section className="rounded-3xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Link
            href={`/listings/${order.listingId}`}
            className="size-24 shrink-0 overflow-hidden rounded-2xl bg-muted"
          >
            <ListingImage
              src={order.listingSnapshot.image ?? ""}
              alt={order.listingSnapshot.title ?? "Ordered item"}
            />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              href={`/listings/${order.listingId}`}
              className="text-lg font-semibold text-ink transition hover:text-emerald"
            >
              {order.listingSnapshot.title ?? "Listing"}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">
              Sold by {order.sellerName || "Bechedaw seller"} ·{" "}
              {order.listingSnapshot.condition || "Pre-owned"}
            </p>
            <p className="mt-2 font-heading text-2xl font-bold text-emerald tabular-nums">
              {formatBDT(order.amount)}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-emerald-tint/60 px-4 py-3 text-sm font-medium text-ink ring-1 ring-emerald/15">
          Status: {statusLabel} · Payment: {paymentLabel}
        </div>

        <div className="mt-6 space-y-3 border-t border-border/70 pt-6 text-sm">
          <p className="flex items-start gap-2 text-ink">
            <MapPin className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
            <span>
              <span className="font-medium">Shipping: </span>
              <span className="text-muted-foreground">{order.shippingAddress}</span>
            </span>
          </p>
          {order.note ? (
            <p className="pl-6 text-muted-foreground">
              <span className="font-medium text-ink">Note: </span>
              {order.note}
            </p>
          ) : null}
        </div>

        {canPay ? (
          <div className="mt-6 border-t border-border/70 pt-6">
            <PayNow orderId={order.id} label={`Pay now · ${formatBDT(order.amount)}`} />
          </div>
        ) : null}

        {detail?.payment?.transactionId && paid ? (
          <p className="mt-4 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-emerald" aria-hidden />
            Payment reference: {detail.payment.transactionId}
          </p>
        ) : null}
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/browse" className={cn(buttonVariants({ variant: "outline" }), "h-10")}>
          Continue browsing
        </Link>
        {user.role === "user" && (
          <Link href="/dashboard/user/orders" className={cn(buttonVariants({ variant: "ghost" }), "h-10")}>
            All my orders
          </Link>
        )}
      </div>
    </div>
  );
}

function BackLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-emerald"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Back to dashboard
    </Link>
  );
}

function OrderSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="bc-shimmer h-4 w-32 rounded bg-muted" />
      <div className="bc-shimmer h-10 w-64 rounded bg-muted" />
      <div className="bc-shimmer h-72 rounded-3xl bg-muted" />
    </div>
  );
}
