import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackageSearch, Store } from "lucide-react";

import { DashboardSelectFilter } from "@/components/dashboard/list-filter";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { SellerOrderRow } from "@/components/dashboard/seller-order-row";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { requireApprovedSeller } from "@/lib/guards";
import { firstParam, pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, type Order, type Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My sales",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 10;

const STATUS_OPTIONS = ORDER_STATUSES.map((status) => ({
  value: status,
  label: ORDER_STATUS_LABEL[status],
}));

export default function SellerSalesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<SalesSkeleton />}>
      <SalesList searchParams={searchParams} />
    </Suspense>
  );
}

async function SalesList({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireApprovedSeller();

  const params = await searchParams;
  const status = firstParam(params.status);
  const page = pageParam(params.page);

  const result = await serverFetch<Paginated<Order>>(
    `/api/orders?${queryString({ scope: "seller", status, page, pageSize: PAGE_SIZE })}`,
    { auth: true }
  );

  const orders = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const basePath = `/dashboard/seller/sales${status ? `?status=${status}` : ""}`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller dashboard"
        title="My sales."
        description="Every order a buyer has placed for one of your listings. Ship a confirmed, paid order here and the buyer is notified the moment it is on its way."
        action={
          <Link
            href="/dashboard/seller/listings"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 gap-2")}
          >
            <Store className="size-4" aria-hidden />
            Manage listings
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
          title="We could not load your sales"
          description="The order service did not respond just now. Nothing is lost — reload the page to try again."
          actionLabel="Try the seller overview"
          actionHref="/dashboard/seller"
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title={status ? "No sales with that status" : "No sales yet"}
          description={
            status
              ? "Try a different status, or clear the filter to see everything you have sold."
              : "When a buyer orders one of your listings it appears here, with the two moves you own: ship it, then confirm delivery."
          }
          actionLabel="See your listings"
          actionHref="/dashboard/seller/listings"
        />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <SellerOrderRow key={order.id} order={order} />
          ))}
        </ul>
      )}

      {pagination ? (
        <DashboardPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          basePath={basePath}
          label="Sales pages"
        />
      ) : null}
    </div>
  );
}

function SalesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-48 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="bc-shimmer h-9 w-full rounded-lg bg-muted sm:w-64" />
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bc-shimmer h-32 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
