import Link from "next/link";
import { Star, Wallet } from "lucide-react";

import { serverFetch } from "@/lib/server-api";
import { formatBDT, formatDate, orderCode, type Order, type Paginated, type PaymentRecord, type Review, type SellerAnalytics } from "@/lib/types";

/** Seller dashboard → Earnings tab (role-scoped `/api/analytics/seller` + paid orders + payment history). */
export async function SellerEarningsPanel() {
  const [analytics, ordersPage, historyPage] = await Promise.all([
    serverFetch<SellerAnalytics>("/api/analytics/seller?days=365", { auth: true }),
    serverFetch<Paginated<Order>>("/api/orders?scope=seller&pageSize=50", { auth: true }),
    serverFetch<Paginated<PaymentRecord>>("/api/payments/history?pageSize=30", { auth: true }),
  ]);
  const payments = historyPage?.data ?? [];

  const paidOrders = (ordersPage?.data ?? []).filter((o) => o.paymentStatus === "paid");
  const totalRevenue = analytics?.totals.revenue ?? 0;
  const paidFromPage = paidOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0);
  const displayTotal = totalRevenue || paidFromPage;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Earnings" value={formatBDT(displayTotal)} hint="Confirmed paid sales" highlight />
        <Stat label="Paid orders" value={String(analytics?.totals.orders ? paidOrders.length : paidOrders.length)} hint={`${analytics?.totals.orders ?? 0} total orders received`} />
        <Stat label="Average order" value={formatBDT(paidOrders.length ? Math.round(paidFromPage / paidOrders.length) : 0)} hint="Recent paid orders" />
        <Stat label="Rating" value={`${(analytics?.totals.avgRating ?? 0).toFixed(1)} ★`} hint={`${analytics?.totals.reviewCount ?? 0} reviews`} />
      </div>

      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/70">
        <div className="flex items-center gap-2 border-b px-5 py-4">
          <Wallet className="size-4 text-emerald" aria-hidden />
          <h3 className="font-semibold text-slate-900">Paid sales</h3>
        </div>
        {paidOrders.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Earnings appear here once a buyer&apos;s payment has been verified as paid.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {paidOrders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
                <div>
                  <Link href={`/orders/${order.id}`} className="font-medium text-slate-900 hover:text-emerald">
                    {order.listingSnapshot.title || `Order ${orderCode(order.id)}`}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {order.buyerName || "Buyer"} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-emerald tabular-nums">{formatBDT(order.amount)}</p>
                  <p className="text-xs capitalize text-slate-500">{order.status}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/70">
        <div className="border-b px-5 py-4">
          <h3 className="font-semibold text-slate-900">Payment transactions</h3>
          <p className="mt-0.5 text-xs text-slate-500">Records from the payments collection (server-verified).</p>
        </div>
        {payments.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">No payment transactions recorded yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                <div>
                  <p className="font-mono text-xs text-slate-700">
                    {payment.transactionId || payment.id}
                  </p>
                  <p className="text-xs capitalize text-slate-500">
                    {payment.method} · {payment.status} · {payment.buyerName || formatDate(payment.createdAt)}
                  </p>
                </div>
                <p className="font-semibold text-slate-900 tabular-nums">{formatBDT(payment.amount)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-slate-500">
        Amounts reflect order totals recorded in MongoDB — payouts and settlement timing depend on the
        payment method and seller arrangement.
      </p>
    </div>
  );
}

function Stat({ label, value, hint, highlight = false }: { label: string; value: string; hint: string; highlight?: boolean }) {
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/70">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-2 font-heading text-2xl font-bold tabular-nums ${highlight ? "text-emerald" : "text-slate-900"}`}>
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
}

/** Seller dashboard → Reviews tab (`/api/reviews/seller`). */
export async function SellerReviewsPanel() {
  const data = await serverFetch<Paginated<Review> & { average?: number }>("/api/reviews/seller?pageSize=30", {
    auth: true,
  });
  const reviews = data?.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 ring-1 ring-slate-200/70">
        <div>
          <h3 className="font-semibold text-slate-900">Reviews from your buyers</h3>
          <p className="text-sm text-slate-500">Feedback left on delivered orders of your listings.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-sm font-semibold text-amber-700">
          <Star className="size-4 fill-current" aria-hidden />
          {(data?.average ?? 0).toFixed(1)} ({data?.pagination.totalItems ?? reviews.length})
        </span>
      </div>

      {reviews.length === 0 ? (
        <p className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500 ring-1 ring-slate-200/70">
          No reviews yet — they appear after buyers receive your items and leave a rating.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/70">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">{review.buyerName || "Buyer"}</span>
                <span className="text-sm font-semibold text-amber-600">{review.rating} ★</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{review.comment}</p>
              <p className="mt-3 text-xs text-slate-400">{formatDate(review.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
