import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackageSearch, Search } from "lucide-react";

import { DashboardSelectFilter } from "@/components/dashboard/list-filter";
import { OrderCard } from "@/components/dashboard/order-card";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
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

/** Every lifecycle status is a legal filter — including the terminal ones. */
const STATUS_OPTIONS = ORDER_STATUSES.map((status) => ({
  value: status,
  label: ORDER_STATUS_LABEL[status],
}));

export default function BuyerOrdersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersList searchParams={searchParams} />
    </Suspense>
  );
}

async function OrdersList({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireUser("/dashboard/user/orders");

  const params = await searchParams;
  const status = firstParam(params.status);
  const page = pageParam(params.page);

  const result = await serverFetch<Paginated<Order>>(
    `/api/orders?${queryString({ scope: "buyer", status, page, pageSize: PAGE_SIZE })}`,
    { auth: true }
  );

  const orders = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const basePath = `/dashboard/user/orders${status ? `?status=${status}` : ""}`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer dashboard"
        title="My orders."
        description="Every purchase you have made, with its payment status and delivery timeline. Filter by status, then open an order to pay, confirm delivery or leave a review."
        action={
          <Link href="/listings" className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}>
            <Search className="size-4" aria-hidden />
            Find something
          </Link>
        }
      />

      <DashboardSelectFilter
        param="status"
        value={status}
        options={STATUS_OPTIONS}
        allLabel="All statuses"
        label="Order status"
        className="w-full sm:w-64"
      />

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
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-56 rounded-lg bg-muted" />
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
