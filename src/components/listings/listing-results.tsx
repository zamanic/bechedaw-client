"use client";

import { SearchX } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import type { Listing } from "@/lib/types";

import { ListingGrid, ListingGridSkeleton } from "./listing-grid";
import { ListingPagination } from "./listing-pagination";
import type { ListingQuery } from "./listing-query";
import { useResultsPending } from "./results-pending";

/**
 * The Browse results area. While the filter bar's transition is in flight the
 * grid resolves to layout-matched card skeletons instead of the stale list, so
 * the region under the filter card always reads "we are fetching" rather than
 * looking settled on outdated rows.
 */
export function ListingResults({
  items,
  query,
  page,
  pages,
  fromHref,
}: {
  items: Listing[];
  query: ListingQuery;
  page: number;
  pages: number;
  /** `/listings?…` URL the details page should be able to return to. */
  fromHref?: string;
}) {
  const { pending } = useResultsPending();

  if (pending) {
    return <ListingGridSkeleton count={items.length || 6} />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="No listings match your filters"
        description="Try another category, widen the price range or clear your filters to see everything currently for sale on Bechedaw."
        actionLabel="Clear filters"
        actionHref="/listings"
      />
    );
  }

  return (
    <>
      <ListingGrid items={items} fromHref={fromHref} />
      <ListingPagination page={page} pages={pages} query={query} className="mt-10" />
    </>
  );
}
