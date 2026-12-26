import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Eye, ExternalLink, ListChecks } from "lucide-react";

import { ListingModerationActions } from "@/components/dashboard/listing-moderation";
import {
  DashboardSearchFilter,
  DashboardSelectFilter,
} from "@/components/dashboard/list-filter";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/empty-state";
import { ListingImage } from "@/components/listings/listing-image";
import { ListingStatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/guards";
import { firstParam, pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  LISTING_STATUSES,
  LISTING_STATUS_LABEL,
  formatBDT,
  formatDate,
  type Listing,
  type Paginated,
} from "@/lib/types";

export const metadata: Metadata = {
  title: "Listing moderation",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 15;

/** Every lifecycle state a listing can be parked in. */
const STATUS_OPTIONS = LISTING_STATUSES.map((status) => ({
  value: status,
  label: LISTING_STATUS_LABEL[status],
}));

const FEATURED_OPTIONS = [{ value: "true", label: "Featured only" }];
const DELETED_OPTIONS = [{ value: "true", label: "Removed only" }];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
];

export default function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<ListingsSkeleton />}>
      <ModerationQueue searchParams={searchParams} />
    </Suspense>
  );
}

async function ModerationQueue({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin();

  const params = await searchParams;
  const q = firstParam(params.q);
  const status = firstParam(params.status);
  const featured = firstParam(params.featured);
  const deleted = firstParam(params.deleted);
  const sort = firstParam(params.sort);
  const sellerId = firstParam(params.sellerId);
  const page = pageParam(params.page);

  // The admin feed is the only endpoint that returns pending and rejected
  // listings — the public Browse filter is pinned to `status: "active"`.
  const result = await serverFetch<Paginated<Listing>>(
    `/api/admin/listings?${queryString({
      q,
      status,
      featured,
      deleted,
      sort,
      sellerId,
      page,
      pageSize: PAGE_SIZE,
    })}`,
    { auth: true }
  );

  const listings = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const filtered = Boolean(q || status || featured || deleted || sort || sellerId);
  const basePath = `/dashboard/admin/listings?${queryString({ q, status, featured, deleted, sort, sellerId })}`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Listing moderation."
        description="Everything sellers have posted, whatever its status. Approving a listing publishes it to buyers in the same second; rejecting it sends your reason straight to the seller."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardSearchFilter
          value={q}
          placeholder="Title, seller or category"
          label="Search listings"
        />
        <DashboardSelectFilter
          param="status"
          value={status}
          options={STATUS_OPTIONS}
          allLabel="All statuses"
          label="Listing status"
        />
        <DashboardSelectFilter
          param="sort"
          value={sort}
          options={SORT_OPTIONS}
          allLabel="Newest first"
          label="Sort listings"
        />
        <DashboardSelectFilter
          param="featured"
          value={featured}
          options={FEATURED_OPTIONS}
          allLabel="All listings"
          label="Featured rail"
        />
        <DashboardSelectFilter
          param="deleted"
          value={deleted}
          options={DELETED_OPTIONS}
          allLabel="Live inventory"
          label="Removed listings"
        />
      </div>

      {!result ? (
        <EmptyState
          icon={ListChecks}
          title="We could not load the moderation queue"
          description="The listing service did not respond just now. The queues refresh themselves — reload to try again."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={filtered ? "Nothing matches those filters" : "The queue is clear"}
          description={
            filtered
              ? "Widen the search or clear a filter to see the rest of the catalogue."
              : "Every listing has been decided. New posts appear here the moment a seller publishes."
          }
          actionLabel={filtered ? "Clear filters" : "Back to the control room"}
          actionHref={filtered ? "/dashboard/admin/listings" : "/dashboard/admin"}
        />
      ) : (
        <ul className="space-y-3">
          {listings.map((listing) => (
            <ModerationRow key={listing.id} listing={listing} />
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

function ModerationRow({ listing }: { listing: Listing }) {
  return (
    <li className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <span className="hidden size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:block">
          <ListingImage src={listing.image} alt={listing.title} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/listings/${listing.id}`}
              className="truncate font-medium text-ink hover:text-emerald hover:underline"
            >
              {listing.title}
            </Link>
            <ListingStatusBadge status={listing.status} />
            {listing.isFeatured ? (
              <span className="text-xs font-semibold text-amber-ink">Featured</span>
            ) : null}
            {listing.isDeleted ? (
              <span className="text-xs font-semibold text-status-cancelled">Removed</span>
            ) : null}
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            {listing.sellerName || "Unknown seller"} · {listing.categoryName || "Uncategorised"} ·{" "}
            {listing.location} · posted {formatDate(listing.createdAt)}
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Eye className="size-3.5" aria-hidden />
            {listing.views.toLocaleString("en-US")} view{listing.views === 1 ? "" : "s"}
            <span aria-hidden>·</span>
            <Link
              href={`/listings/${listing.id}`}
              className="inline-flex items-center gap-1 font-medium text-emerald hover:underline"
            >
              Open listing
              <ExternalLink className="size-3" aria-hidden />
            </Link>
          </p>

          {listing.status === "rejected" && listing.rejectionReason ? (
            <p className="mt-3 rounded-lg bg-status-failed/10 px-3 py-2 text-xs leading-relaxed text-status-failed">
              <span className="font-semibold">Rejected: </span>
              {listing.rejectionReason}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-col gap-3 lg:items-end">
          <span className="font-heading font-semibold text-ink tabular-nums">
            {formatBDT(listing.price)}
          </span>
          <ListingModerationActions
            listingId={listing.id}
            title={listing.title}
            status={listing.status}
            isFeatured={listing.isFeatured}
          />
        </div>
      </div>
    </li>
  );
}

function ListingsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-40 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-64 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bc-shimmer h-16 rounded-lg bg-muted" />
        ))}
      </div>
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="bc-shimmer h-28 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
