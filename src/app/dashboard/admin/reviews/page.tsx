import type { Metadata } from "next";
import { Suspense } from "react";
import { Star } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { Rating, ReviewModeration } from "@/components/dashboard/review-modal";
import { EmptyState } from "@/components/empty-state";
import { requireAdmin } from "@/lib/guards";
import { pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import { formatDate, type AdminReviewRow, type Paginated } from "@/lib/types";

export const metadata: Metadata = {
  title: "Reviews",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 15;

export default function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<ReviewsSkeleton />}>
      <ReviewsList searchParams={searchParams} />
    </Suspense>
  );
}

async function ReviewsList({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin();

  const params = await searchParams;
  const page = pageParam(params.page);

  const result = await serverFetch<Paginated<AdminReviewRow>>(
    `/api/admin/reviews?${queryString({ page, pageSize: PAGE_SIZE })}`,
    { auth: true }
  );

  const reviews = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const basePath = "/dashboard/admin/reviews";

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin · Community"
        title="Reviews."
        description="Every rating a delivered order has produced. Moderating a review here removes it from the listing page and from the seller's average — the buyer is not notified."
      />

      {!result ? (
        <EmptyState
          icon={Star}
          title="We could not load the reviews"
          description="The review service did not respond just now. Nothing has been removed — reload the page to try again."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="A buyer can review a listing once its order is delivered. The first one shows up here."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <Rating value={review.rating} />
                  <span className="text-xs text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-ink">
                  {review.buyerName || "A buyer"}
                </p>
                <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {review.comment || "Rated without a written comment."}
                </p>
              </div>

              <div className="shrink-0">
                <ReviewModeration review={review} />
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
          label="Review pages"
        />
      ) : null}
    </div>
  );
}

function ReviewsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-44 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="bc-shimmer h-28 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
