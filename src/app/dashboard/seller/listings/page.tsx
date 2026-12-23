import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackagePlus, PlusCircle, Store } from "lucide-react";

import { DashboardSelectFilter } from "@/components/dashboard/list-filter";
import { ListingRow } from "@/components/dashboard/listing-row";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { requireApprovedSeller } from "@/lib/guards";
import { firstParam, pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  LISTING_STATUSES,
  LISTING_STATUS_LABEL,
  type Listing,
  type Paginated,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My listings",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 12;

/** Every lifecycle state a seller's listing can be in, as a filter. */
const STATUS_OPTIONS = LISTING_STATUSES.map((status) => ({
  value: status,
  label: LISTING_STATUS_LABEL[status],
}));

export default function SellerListingsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<ListingsSkeleton />}>
      <ListingsList searchParams={searchParams} />
    </Suspense>
  );
}

async function ListingsList({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireApprovedSeller();

  const params = await searchParams;
  const status = firstParam(params.status);
  const page = pageParam(params.page);

  // Owner shape: the API returns `isDeleted`, `rejectionReason` and `views` on
  // this endpoint only, so a rejected listing can explain itself here.
  const result = await serverFetch<Paginated<Listing>>(
    `/api/listings/seller/me?${queryString({ status, page, pageSize: PAGE_SIZE })}`,
    { auth: true }
  );

  const listings = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const basePath = `/dashboard/seller/listings${status ? `?status=${status}` : ""}`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller dashboard"
        title="My listings."
        description="Everything you have posted, newest first. Each new or edited listing re-enters the review queue before buyers can see it — the status column tells you where it stands."
        action={
          <Link
            href="/dashboard/seller/listings/create"
            className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
          >
            <PlusCircle className="size-4" aria-hidden />
            New listing
          </Link>
        }
      />

      <DashboardSelectFilter
        param="status"
        value={status}
        options={STATUS_OPTIONS}
        allLabel="All statuses"
        label="Listing status"
        className="w-full sm:w-64"
      />

      {!result ? (
        <EmptyState
          icon={Store}
          title="We could not load your listings"
          description="The listing service did not respond just now. Nothing is lost — reload the page to try again."
          actionLabel="Try the seller overview"
          actionHref="/dashboard/seller"
        />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={PackagePlus}
          title={status ? "No listings with that status" : "You have not listed anything yet"}
          description={
            status
              ? "Try a different status, or clear the filter to see your whole inventory."
              : "Post your first item and it enters the moderation queue. Once an administrator approves it, buyers can find it in Browse."
          }
          actionLabel="Create a listing"
          actionHref="/dashboard/seller/listings/create"
        />
      ) : (
        <ul className="space-y-3">
          {listings.map((listing) => (
            <ListingRow key={listing.id} listing={listing} />
          ))}
        </ul>
      )}

      {pagination ? (
        <DashboardPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          basePath={basePath}
          label="Listing pages"
        />
      ) : null}
    </div>
  );
}

function ListingsSkeleton() {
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
          <div key={i} className="bc-shimmer h-28 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
