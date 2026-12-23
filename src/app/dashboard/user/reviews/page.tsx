import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MessageSquareQuote, Star } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { ReviewDelete } from "@/components/dashboard/review-delete";
import { EmptyState } from "@/components/empty-state";
import { requireUser } from "@/lib/guards";
import { pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import { formatDateTime, type Paginated, type Review } from "@/lib/types";

export const metadata: Metadata = {
  title: "My reviews",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 10;

export default function BuyerReviewsPage({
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
  await requireUser("/dashboard/user/reviews");

  const params = await searchParams;
  const page = pageParam(params.page);

  const result = await serverFetch<Paginated<Review>>(
    `/api/reviews/me?${queryString({ page, pageSize: PAGE_SIZE })}`,
    { auth: true }
  );

  const reviews = result?.data ?? [];
  const pagination = result?.pagination ?? null;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer dashboard"
        title="Your reviews."
        description="One review per delivered order — this is where they live. Deleting a review removes it from the listing straight away and cannot be undone."
      />

      {!result ? (
        <EmptyState
          icon={MessageSquareQuote}
          title="We could not load your reviews"
          description="The Bechedaw service did not respond just now. Reload the page to try again."
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title="No reviews yet"
          description="Once an order is delivered you can rate it — your review helps the next buyer decide."
          actionLabel="See your orders"
          actionHref="/dashboard/user/orders"
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        className={
                          value <= review.rating
                            ? "size-4 fill-amber-ink text-amber-ink"
                            : "size-4 text-muted-foreground/40"
                        }
                        aria-hidden
                      />
                    ))}
                    <span className="ml-2 font-medium text-ink tabular-nums">{review.rating}/5</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Written {formatDateTime(review.createdAt)}
                  </p>
                </div>
                <ReviewDelete reviewId={review.id} />
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">
                {review.comment}
              </p>

              <Link
                href={`/listings/${review.listingId}`}
                className="mt-3 inline-flex text-sm font-semibold text-emerald hover:underline"
              >
                View the listing
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pagination ? (
        <DashboardPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          basePath="/dashboard/user/reviews"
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
        <div className="bc-shimmer mt-3 h-8 w-48 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-xl rounded-full bg-muted" />
      </div>
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bc-shimmer h-32 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
