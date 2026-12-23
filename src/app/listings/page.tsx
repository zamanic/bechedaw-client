import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageSearch } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { ListingFilters } from "@/components/listings/listing-filters";
import {
  listingApiPath,
  parseListingQuery,
  type RawSearchParams,
} from "@/components/listings/listing-query";
import { ListingResults } from "@/components/listings/listing-results";
import { ResultsPendingProvider } from "@/components/listings/results-pending";
import { Skeleton } from "@/components/ui/skeleton";
import { serverFetch } from "@/lib/server-api";
import type { Category, Listing, Paginated } from "@/lib/types";

export const metadata: Metadata = {
  title: "Browse listings",
  description:
    "Search and filter verified pre-owned listings across Bangladesh — electronics, furniture, vehicles, books, fashion and home appliances, with price, condition and city filters.",
};

interface ListingsPageProps {
  searchParams: Promise<RawSearchParams>;
}

/**
 * Browse Listings (Challenge 2). The URL is the single source of truth: every
 * filter, sort and page lives in `?q=…&category=…&page=…`, the server reads it
 * and asks MongoDB once. Nothing is ever filtered in the browser.
 */
export default function ListingsPage({ searchParams }: ListingsPageProps) {
  return (
    <div className="bc-shell bc-section">
      <header className="max-w-3xl">
        <p className="bc-eyebrow">Browse listings</p>
        <h1 className="bc-h1 mt-3 font-bold text-ink">
          Every item on Bechedaw, in one honest index.
        </h1>
        <p className="bc-body mt-4 text-muted-foreground">
          Each listing below was checked by our moderators before it went live.
          Search by name, then narrow by category, condition, city and price — the
          results are queried, sorted and paged straight from the database.
        </p>
      </header>

      <Suspense fallback={<ExplorerSkeleton />}>
        <ListingsExplorer searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** The data-dependent half: reads the URL, fetches once, renders filters + grid. */
async function ListingsExplorer({ searchParams }: ListingsPageProps) {
  const raw = await searchParams;
  const query = parseListingQuery(raw);

  const [data, categoryPage] = await Promise.all([
    serverFetch<Paginated<Listing>>(listingApiPath(query)),
    serverFetch<{ data: Category[] }>("/api/categories"),
  ]);

  if (!data) {
    return (
      <div className="mt-10">
        <EmptyState
          icon={PackageSearch}
          title="We couldn't load listings right now"
          description="The Bechedaw marketplace may be starting up. Please refresh in a moment, or head back home and try again."
          actionLabel="Return to home"
          actionHref="/"
        />
      </div>
    );
  }

  const categories = (categoryPage?.data ?? []).map((category) => ({
    name: category.name,
    slug: category.slug,
  }));

  return (
    <ResultsPendingProvider>
      <div className="mt-10">
        <ListingFilters total={data.pagination.totalItems} categories={categories} />
      </div>

      <div className="mt-8">
        <ListingResults
          items={data.data}
          query={query}
          page={data.pagination.page}
          pages={data.pagination.totalPages}
        />
      </div>
    </ResultsPendingProvider>
  );
}

/** Layout-matched fallback so the page does not jump when results stream in. */
function ExplorerSkeleton() {
  return (
    <>
      <div className="mt-10 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-8 w-full" />
          ))}
        </div>
        <div className="mt-4 border-t border-border pt-4">
          <Skeleton className="h-5 w-40" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="flex flex-1 flex-col gap-3 p-4">
              <Skeleton className="h-3 w-20 rounded-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="mt-auto h-6 w-24" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
