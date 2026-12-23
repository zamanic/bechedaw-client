import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  PackageSearch,
  ReceiptText,
  Store,
} from "lucide-react";

import { OrderActions, ReviewComposer } from "@/components/dashboard/order-actions";
import { OrderTimelineList, OrderTracker } from "@/components/dashboard/order-timeline";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/empty-state";
import { ListingImage } from "@/components/listings/listing-image";
import { ReceiptDownload } from "@/components/receipt-download";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import {
  formatBDT,
  formatDate,
  formatDateTime,
  orderCode,
  type OrderDetail,
  type Paginated,
  type Review,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Order detail",
  robots: { index: false, follow: false },
};

/** Payment methods as the buyer should read them. */
const METHOD_LABEL: Record<string, string> = {
  stripe: "Card — Stripe",
  sslcommerz: "SSLCOMMERZ (bKash, Nagad, Rocket, card)",
  manual: "Marked paid by an administrator",
};

export default function BuyerOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderView params={params} />
    </Suspense>
  );
}

async function OrderView({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("/dashboard/user/orders");
  const { id } = await params;

  const [detail, myReviews] = await Promise.all([
    serverFetch<OrderDetail>(`/api/orders/${encodeURIComponent(id)}`, { auth: true }),
    serverFetch<Paginated<Review>>("/api/reviews/me?pageSize=100", { auth: true }),
  ]);

  const order = detail?.order ?? null;

  if (!order) {
    return (
      <div className="space-y-6">
        <BackToOrders />
        <EmptyState
          icon={PackageSearch}
          title="We could not load this order"
          description="Either the link is out of date or the order service did not respond. Open My Orders to find it again."
          actionLabel="Back to my orders"
          actionHref="/dashboard/user/orders"
        />
      </div>
    );
  }

  const payment = detail?.payment ?? null;
  const reviewed = Boolean(myReviews?.data.some((review) => review.orderId === order.id));

  // Mirrors the API's own guards (orderRoutes.js) — the server still re-checks.
  const canCancel = order.status === "pending" || order.status === "confirmed";
  const canDeliver = order.status === "shipped";
  const canPay = order.paymentStatus === "unpaid" && order.status === "pending";
  const canReview = order.status === "delivered" && !reviewed;

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <BackToOrders />

        <DashboardPageHeader
          eyebrow={`Order ${orderCode(order.id)}`}
          title={order.listingSnapshot.title ?? "Ordered item"}
          description={`Placed ${formatDate(order.createdAt)} with ${order.sellerName || "the seller"}.`}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          }
        />
      </div>

      <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
        <h2 className="bc-h3 font-semibold text-ink">Progress</h2>
        <div className="mt-5">
          <OrderTracker status={order.status} />
        </div>
        {canPay || canCancel || canDeliver ? (
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border/70 pt-5">
            {canPay ? (
              <Link
                href={`/checkout/${order.id}`}
                className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
              >
                <CreditCard className="size-4" aria-hidden />
                Pay {formatBDT(order.amount)}
              </Link>
            ) : null}
            <OrderActions orderId={order.id} canCancel={canCancel} canDeliver={canDeliver} />
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <section className="space-y-4">
            <h2 className="bc-h3 font-semibold text-ink">Item</h2>
            <Link
              href={order.listingId ? `/listings/${order.listingId}` : "/listings"}
              className="bc-card-hover flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
            >
              <span className="hidden size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:block">
                <ListingImage
                  src={order.listingSnapshot.image ?? ""}
                  alt={order.listingSnapshot.title ?? "Ordered item"}
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">
                  {order.listingSnapshot.title ?? "Listing removed"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {order.listingSnapshot.categoryName || "Uncategorised"}
                </p>
              </div>
              <span className="shrink-0 font-heading font-semibold text-ink tabular-nums">
                {formatBDT(order.listingSnapshot.price ?? order.amount)}
              </span>
            </Link>
          </section>

          <section className="space-y-4">
            <h2 className="bc-h3 font-semibold text-ink">Delivery</h2>
            <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <p className="flex items-start gap-2 text-sm text-ink">
                <MapPin className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
                <span className="whitespace-pre-line">{order.shippingAddress}</span>
              </p>
              {order.note ? (
                <p className="mt-4 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                  <span className="font-medium text-ink">Your note: </span>
                  {order.note}
                </p>
              ) : null}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="bc-h3 font-semibold text-ink">History</h2>
            <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <OrderTimelineList entries={order.timeline} />
            </div>
          </section>

          {canReview ? (
            <section className="space-y-4">
              <h2 className="bc-h3 font-semibold text-ink">Leave a review</h2>
              <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
                <ReviewComposer
                  orderId={order.id}
                  listingTitle={order.listingSnapshot.title ?? "this item"}
                />
              </div>
            </section>
          ) : reviewed ? (
            <p className="rounded-2xl bg-emerald-tint p-4 text-sm text-emerald ring-1 ring-emerald/20">
              You have already reviewed this order — manage it from My Reviews.
            </p>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="flex items-center gap-2 font-heading font-semibold text-ink">
              <ReceiptText className="size-4 text-emerald" aria-hidden />
              Summary
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Item price" value={formatBDT(order.listingSnapshot.price ?? order.amount)} />
              <Row label="Order total" value={formatBDT(order.amount)} strong />
              <div className="border-t border-border/70 pt-3">
                <Row label="Payment" value={payment ? payment.status : order.paymentStatus} />
                {payment ? (
                  <>
                    <Row label="Method" value={METHOD_LABEL[payment.method] ?? payment.method} />
                    {payment.transactionId ? (
                      <Row label="Transaction" value={payment.transactionId} mono />
                    ) : null}
                    {payment.paidAt ? (
                      <Row label="Paid" value={formatDateTime(payment.paidAt)} />
                    ) : null}
                  </>
                ) : null}
              </div>
            </dl>
            {order.paymentStatus === "paid" ? (
              <div className="mt-5 border-t border-border/70 pt-5">
                <ReceiptDownload orderId={order.id} label="Download receipt (PDF)" className="w-full justify-center" />
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="flex items-center gap-2 font-heading font-semibold text-ink">
              <Store className="size-4 text-emerald" aria-hidden />
              Seller
            </h2>
            <p className="mt-2 font-medium text-ink">{order.sellerName || "Bechedaw seller"}</p>
            <Link
              href={`/sellers/${order.sellerId}`}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline"
            >
              Visit storefront
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function BackToOrders() {
  return (
    <Link
      href="/dashboard/user/orders"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
    >
      <ArrowLeft className="size-4" aria-hidden />
      All orders
    </Link>
  );
}

function Row({
  label,
  value,
  strong,
  mono,
}: {
  label: string;
  value: string;
  strong?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "text-right text-ink",
          strong && "font-heading text-base font-bold tabular-nums",
          mono && "font-mono text-xs break-all"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function OrderDetailSkeleton() {
  return (
    <div className="space-y-8">
      <div className="bc-shimmer h-4 w-24 rounded-full bg-muted" />
      <div className="space-y-3 border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-40 rounded-full bg-muted" />
        <div className="bc-shimmer h-8 w-72 rounded-lg bg-muted" />
      </div>
      <div className="bc-shimmer h-44 rounded-2xl bg-muted" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <div className="bc-shimmer h-28 rounded-2xl bg-muted" />
          <div className="bc-shimmer h-40 rounded-2xl bg-muted" />
        </div>
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
