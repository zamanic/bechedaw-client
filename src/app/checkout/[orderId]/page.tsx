import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, MapPin, ShieldCheck, Truck } from "lucide-react";

import { CheckoutStepOne } from "@/components/checkout/checkout-step-one";
import { PayNow } from "@/components/checkout/pay-now";
import { ListingImage } from "@/components/listings/listing-image";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import { formatBDT, formatDate, orderCode, type OrderDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

/**
 * The dynamic segment serves BOTH live's `/checkout/[listingId]` (Step 1 when
 * the segment is a listing id) and local's `/checkout/[orderId]` (Step 2 when
 * the segment is an existing order id).
 */
export default function CheckoutParamPage({ params }: { params: Promise<{ orderId: string }> }) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<PaySkeleton />}>
        <PayOrStepOne params={params} />
      </Suspense>
    </div>
  );
}

async function PayOrStepOne({ params }: { params: Promise<{ orderId: string }> }) {
  await requireUser("/dashboard/user/orders");
  const { orderId } = await params;

  const detail = await serverFetch<OrderDetail>(`/api/orders/${encodeURIComponent(orderId)}`, {
    auth: true,
  });

  // Not an order for this user — try as a listing id (live `/checkout/[listingId]`).
  if (!detail?.order) {
    return <CheckoutStepOne listingId={orderId} />;
  }

  const order = detail.order;
  const closed = order.status === "cancelled" || order.status === "refunded";
  const paid = order.paymentStatus === "paid";
  const canPay = !paid && !closed;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-emerald"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All orders
      </Link>

      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-emerald uppercase">
          Order {orderCode(order.id)} · {paid || closed ? "Payment" : "Step 2 of 2"}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {paid ? "This order is paid." : closed ? "This order is closed." : "Complete your payment"}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <section className="rounded-2xl bg-white p-6 ring-1 ring-slate-200/80 sm:p-7">
        <h2 className="text-lg font-semibold text-slate-900">
          {paid ? "Payment already received" : closed ? "Nothing is owed" : "Pay securely with Stripe"}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {paid
            ? `Paid ${formatBDT(order.amount)}. The seller has been notified and can ship your order.`
            : closed
              ? `This order was ${order.status}. No payment can be taken for it.`
              : `You are paying ${formatBDT(order.amount)} for “${order.listingSnapshot.title ?? "this item"}”. Continue to Stripe Checkout to pay by card — test card 4242 4242 4242 4242 works in test mode.`}
        </p>

        <div className="mt-6">
          {paid ? (
            <Link href={`/orders/${order.id}`} className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}>
              <CheckCircle2 className="size-4" aria-hidden />
              View order &amp; receipt
            </Link>
          ) : closed ? (
            <Link href="/browse" className={cn(buttonVariants({ size: "lg" }), "h-11")}>
              Browse other listings
            </Link>
          ) : canPay ? (
            <PayNow orderId={order.id} label={`Pay now · ${formatBDT(order.amount)}`} />
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/80">
          <h2 className="font-heading font-semibold text-slate-900">What you are buying</h2>
          <div className="mt-4 flex items-center gap-4">
            <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
              <ListingImage
                src={order.listingSnapshot.image ?? ""}
                alt={order.listingSnapshot.title ?? "Ordered item"}
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">
                {order.listingSnapshot.title ?? "Listing removed"}
              </p>
              <p className="mt-2 font-heading font-semibold text-emerald tabular-nums">
                {formatBDT(order.amount)}
              </p>
            </div>
          </div>
          <p className="mt-4 border-t pt-4 text-xs text-slate-500">
            Sold by {order.sellerName || "a Bechedaw seller"} · ordered {formatDate(order.createdAt)}
          </p>
        </section>

        <section className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/80">
          <h2 className="font-heading font-semibold text-slate-900">Shipping to</h2>
          <p className="mt-4 flex items-start gap-2 text-sm text-slate-700">
            <MapPin className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
            <span>{order.shippingAddress}</span>
          </p>
          {order.note ? (
            <p className="mt-4 border-t pt-4 text-sm text-slate-500">{order.note}</p>
          ) : null}
        </section>
      </div>

      {!paid && !closed ? (
        <ul className="grid gap-3 sm:grid-cols-3">
          <TrustNote icon={ShieldCheck} text="Payments verified on the server with Stripe" />
          <TrustNote icon={Truck} text="The seller ships once payment is confirmed" />
          <TrustNote icon={CheckCircle2} text="Download your PDF receipt after payment" />
        </ul>
      ) : null}
    </div>
  );
}

function TrustNote({ icon: Icon, text }: { icon: typeof ShieldCheck; text: string }) {
  return (
    <li className="flex items-start gap-2 rounded-2xl bg-white p-4 text-xs text-slate-600 ring-1 ring-slate-200/80">
      <Icon className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
      {text}
    </li>
  );
}

function PaySkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="bc-shimmer h-4 w-24 rounded-full bg-muted" />
      <div className="bc-shimmer h-9 w-80 rounded-lg bg-muted" />
      <div className="bc-shimmer h-48 rounded-2xl bg-muted" />
    </div>
  );
}
