import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, MapPin, PackageSearch, ShieldCheck, Truck } from "lucide-react";

import { PayNow } from "@/components/checkout/pay-now";
import { EmptyState } from "@/components/empty-state";
import { ListingImage } from "@/components/listings/listing-image";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import { formatBDT, formatDate, orderCode, type OrderDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pay for your order",
  robots: { index: false, follow: false },
};

/**
 * Step two of buying: send the buyer to the payment gateway.
 *
 * The page reads the order back from the API so the amount on the button is
 * the amount stored in Mongo. Orders that are already paid, cancelled or
 * refunded never see a Pay button — the server would reject the attempt with
 * a 409 anyway.
 */
export default function CheckoutOrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<PaySkeleton />}>
        <PayView params={params} />
      </Suspense>
    </div>
  );
}

async function PayView({ params }: { params: Promise<{ orderId: string }> }) {
  await requireUser("/dashboard/user/orders");
  const { orderId } = await params;

  const detail = await serverFetch<OrderDetail>(`/api/orders/${encodeURIComponent(orderId)}`, {
    auth: true,
  });
  const order = detail?.order ?? null;

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <BackToOrders />
        <EmptyState
          icon={PackageSearch}
          title="We could not open that order"
          description="The link may be out of date, or the order belongs to another account. Open My Orders to find it again."
          actionLabel="My orders"
          actionHref="/dashboard/user/orders"
        />
      </div>
    );
  }

  const closed = order.status === "cancelled" || order.status === "refunded";
  const paid = order.paymentStatus === "paid";
  const canPay = !paid && !closed;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <BackToOrders />

      <div>
        <p className="bc-eyebrow">
          Order {orderCode(order.id)} · {paid || closed ? "Payment" : "Step 2 of 2"}
        </p>
        <h1 className="bc-h1 mt-3 font-bold text-ink">
          {paid ? "This order is paid." : closed ? "This order is closed." : "Complete your payment"}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
        <h2 className="bc-h3 font-semibold text-ink">
          {paid ? "Payment already received" : closed ? "Nothing is owed" : "Pay securely"}
        </h2>
        <p className="bc-body mt-3 text-muted-foreground">
          {paid
            ? `Paid ${formatBDT(order.amount)}. The seller has been notified and can ship your order — track it from the order page.`
            : closed
              ? `This order was ${order.status}. No payment can be taken for it, and any charge already made is returned by an administrator.`
              : `You are paying ${formatBDT(order.amount)} for “${order.listingSnapshot.title ?? "this item"}”. You will be taken to the payment gateway and returned here afterwards.`}
        </p>

        <div className="mt-6">
          {paid ? (
            <Link
              href={`/dashboard/user/orders/${order.id}`}
              className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
            >
              <CheckCircle2 className="size-4" aria-hidden />
              View the order
            </Link>
          ) : closed ? (
            <Link href="/listings" className={cn(buttonVariants({ size: "lg" }), "h-11")}>
              Browse other listings
            </Link>
          ) : canPay ? (
            <PayNow orderId={order.id} label={`Pay ${formatBDT(order.amount)}`} />
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-heading font-semibold text-ink">What you are buying</h2>
          <div className="mt-4 flex items-center gap-4">
            <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
              <ListingImage
                src={order.listingSnapshot.image ?? ""}
                alt={order.listingSnapshot.title ?? "Ordered item"}
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink">
                {order.listingSnapshot.title ?? "Listing removed"}
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {order.listingSnapshot.categoryName || "Uncategorised"}
              </p>
              <p className="mt-2 font-heading font-semibold text-ink tabular-nums">
                {formatBDT(order.amount)}
              </p>
            </div>
          </div>
          <p className="mt-4 border-t border-border/70 pt-4 text-xs text-muted-foreground">
            Sold by {order.sellerName || "a Bechedaw seller"} · ordered {formatDate(order.createdAt)}
          </p>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-heading font-semibold text-ink">Delivery to</h2>
          <p className="mt-4 flex items-start gap-2 text-sm text-ink">
            <MapPin className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
            <span className="whitespace-pre-line">{order.shippingAddress}</span>
          </p>
          {order.note ? (
            <p className="mt-4 border-t border-border/70 pt-4 text-sm text-muted-foreground">
              <span className="font-medium text-ink">Your note: </span>
              {order.note}
            </p>
          ) : null}
        </section>
      </div>

      {!paid && !closed ? (
        <ul className="grid gap-3 sm:grid-cols-3">
          <TrustNote icon={ShieldCheck} text="Payments are verified on the server, never in the browser" />
          <TrustNote icon={Truck} text="The seller ships once the payment is confirmed" />
          <TrustNote icon={CheckCircle2} text="Card, bKash and Nagad through the connected gateway" />
        </ul>
      ) : null}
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

function TrustNote({ icon: Icon, text }: { icon: typeof ShieldCheck; text: string }) {
  return (
    <li className="flex items-start gap-2 rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-foreground/10">
      <Icon className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
      {text}
    </li>
  );
}

function PaySkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="bc-shimmer h-4 w-24 rounded-full bg-muted" />
      <div className="space-y-3">
        <div className="bc-shimmer h-3 w-48 rounded-full bg-muted" />
        <div className="bc-shimmer h-9 w-80 rounded-lg bg-muted" />
      </div>
      <div className="bc-shimmer h-48 rounded-2xl bg-muted" />
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="bc-shimmer h-40 rounded-2xl bg-muted" />
        <div className="bc-shimmer h-40 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
