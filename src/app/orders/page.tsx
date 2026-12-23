import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackageSearch, Search } from "lucide-react";

import { DashboardSelectFilter } from "@/components/dashboard/list-filter";
import { OrderCard } from "@/components/dashboard/order-card";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { firstParam, pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABEL,
  type Order,
  type Paginated,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My orders",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 10;

const STATUS_OPTIONS = ORDER_STATUSES.map((status) => ({
  value: status,
  label: ORDER_STATUS_LABEL[status],
}));

/**
 * The short top-level shortcut the header links to.
 *
 * It shows the signed-in account's own purchases (`scope=buyer`) — the same
 * MongoDB query the buyer dashboard runs, so the two can never disagree.
 */
export default function OrdersPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<OrdersSkeleton />}>
        <OrdersList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function OrdersList({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireUser("/orders");

  const params = await searchParams;
  const status = firstParam(params.status);
  const page = pageParam(params.page);

  const result = await serverFetch<Paginated<Order>>(
    `/api/orders?${queryString({ scope: "buyer", status, page, pageSize: PAGE_SIZE })}`,
    { auth: true }
  );

  const orders = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const basePath = `/orders${status ? `?status=${status}` : ""}`;

  return (
    <div className="space-y-8">
      <header className="border-b border-border/70 pb-6">
        <p className="bc-eyebrow">Your account</p>
        <h1 className="bc-h1 mt-3 font-bold text-ink">My orders.</h1>
        <p className="bc-body mt-3 max-w-2xl text-muted-foreground">
          Everything you have bought on Bechedaw, with its payment state and delivery timeline. Open
          an order to pay, confirm delivery or leave a review.
        </p>
      </header>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <DashboardSelectFilter
          param="status"
          value={status}
          options={STATUS_OPTIONS}
          allLabel="All statuses"
          label="Order status"
          className="w-full sm:w-64"
        />
        <Link href="/listings" className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}>
          <Search className="size-4" aria-hidden />
          Find something
        </Link>
      </div>

      {!result ? (
        <EmptyState
          icon={PackageSearch}
          title="We could not load your orders"
          description="The order service did not respond just now. Nothing is lost — reload the page to try again."
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title={status ? "No orders with that status" : "You have not ordered anything yet"}
          description={
            status
              ? "Try a different status, or clear the filter to see your full history."
              : "When you buy something it appears here with its timeline, payment state and receipt."
          }
          actionLabel="Explore listings"
          actionHref="/listings"
        />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard
                order={order}
                href={`/dashboard/user/orders/${order.id}`}
                partyLabel="Seller"
                partyName={order.sellerName}
              />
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
    <div className="space-y-8">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-28 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-9 w-56 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="bc-shimmer h-9 w-full rounded-lg bg-muted sm:w-64" />
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="bc-shimmer h-24 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
