import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Receipt } from "lucide-react";

import { AdminRefundButton } from "@/components/dashboard/admin-order-actions";
import {
  DashboardDateFilter,
  DashboardSearchFilter,
  DashboardSelectFilter,
} from "@/components/dashboard/list-filter";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/empty-state";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/guards";
import { firstParam, pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABEL,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABEL,
  formatBDT,
  formatDate,
  orderCode,
  type AdminOrderRow,
  type Paginated,
} from "@/lib/types";

export const metadata: Metadata = {
  title: "All orders",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 15;

const STATUS_OPTIONS = ORDER_STATUSES.map((status) => ({
  value: status,
  label: ORDER_STATUS_LABEL[status],
}));

const PAYMENT_OPTIONS = PAYMENT_STATUSES.map((status) => ({
  value: status,
  label: PAYMENT_STATUS_LABEL[status],
}));

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <AllOrders searchParams={searchParams} />
    </Suspense>
  );
}

async function AllOrders({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin();

  const params = await searchParams;
  const q = firstParam(params.q);
  const status = firstParam(params.status);
  const paymentStatus = firstParam(params.paymentStatus);
  const dateFrom = firstParam(params.dateFrom);
  const dateTo = firstParam(params.dateTo);
  const sellerId = firstParam(params.sellerId);
  const page = pageParam(params.page);

  const result = await serverFetch<Paginated<AdminOrderRow>>(
    `/api/admin/orders?${queryString({
      q,
      status,
      paymentStatus,
      dateFrom,
      dateTo,
      sellerId,
      page,
      pageSize: PAGE_SIZE,
    })}`,
    { auth: true }
  );

  const orders = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const filtered = Boolean(q || status || paymentStatus || dateFrom || dateTo || sellerId);
  const basePath = `/dashboard/admin/orders?${queryString({
    q,
    status,
    paymentStatus,
    dateFrom,
    dateTo,
    sellerId,
  })}`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Every order."
        description="Both sides of every transaction, newest first. Status follows the fulfilment chain; the payment column is written by the gateway webhook."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <DashboardSearchFilter
          value={q}
          placeholder="Order ID, buyer or seller"
          label="Search orders"
        />
        <DashboardSelectFilter
          param="status"
          value={status}
          options={STATUS_OPTIONS}
          allLabel="All order statuses"
          label="Fulfilment"
        />
        <DashboardSelectFilter
          param="paymentStatus"
          value={paymentStatus}
          options={PAYMENT_OPTIONS}
          allLabel="Any payment state"
          label="Payment"
        />
        <DashboardDateFilter param="dateFrom" value={dateFrom} label="From date" />
        <DashboardDateFilter param="dateTo" value={dateTo} label="To date" />
      </div>

      {!result ? (
        <EmptyState
          icon={Receipt}
          title="We could not load the orders"
          description="The order service did not respond just now. Nothing is lost — reload the page to try again."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={filtered ? "No orders match those filters" : "No orders yet"}
          description={
            filtered
              ? "Try a different status, or clear the filters to see every order on the platform."
              : "When a buyer checks out, the order lands here and in both parties' dashboards."
          }
          actionLabel={filtered ? "Clear filters" : "Back to the control room"}
          actionHref={filtered ? "/dashboard/admin/orders" : "/dashboard/admin"}
        />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-emerald">
                    #{orderCode(order.id)}
                  </span>
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
                <p className="mt-1.5 truncate font-medium text-ink">{order.title || "Listing removed"}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {order.buyerName || order.buyerEmail || "Unknown buyer"} bought from{" "}
                  {order.sellerName || "an unknown seller"} · {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                <span className="font-heading font-semibold text-ink tabular-nums">
                  {formatBDT(order.amount)}
                </span>
                <Link
                  href={`/orders/${order.id}`}
                  className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-ink hover:bg-muted"
                >
                  View details
                </Link>
                {order.paymentStatus === "paid" ? (
                  <AdminRefundButton orderId={order.id} />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      {pagination ? (
        <DashboardPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          basePath={basePath}
          label="Order pages"
        />
      ) : null}
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-40 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-48 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="bc-shimmer h-16 rounded-lg bg-muted" />
        <div className="bc-shimmer h-16 rounded-lg bg-muted" />
      </div>
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="bc-shimmer h-24 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
