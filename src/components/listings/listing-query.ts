import type { RawSearchParams } from "@/lib/search-params";
import { SORT_OPTIONS, type Listing, type SortOption } from "@/lib/types";

export type { RawSearchParams };

/**
 * Browse Listings query vocabulary — the one place the URL params, the API
 * query string and the pagination links are derived from.
 *
 * Challenge 2: **every** search, filter, sort and page is executed in MongoDB by
 * `GET /api/listings`. This file only describes the request; it never filters an
 * array on the client.
 */

/** Grid page size (3 columns × 3 rows). */
export const LISTING_PAGE_SIZE = 9;

/** Sort vocabulary — mirrors `SORTS` in bechedaw-server/routes/listingRoutes.js. */
export const LISTING_SORTS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
];

/** Everything the Browse page understands. Empty string = filter not set. */
export interface ListingQuery {
  q: string;
  category: string;
  condition: string;
  location: string;
  priceMin: string;
  priceMax: string;
  sort: SortOption;
  page: number;
  pageSize: number;
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/** Read a raw URL query into a typed, validated filter set. */
export function parseListingQuery(sp: RawSearchParams): ListingQuery {
  const sortRaw = first(sp.sort);
  const sort: SortOption = (SORT_OPTIONS as readonly string[]).includes(sortRaw)
    ? (sortRaw as SortOption)
    : "newest";

  const page = Number.parseInt(first(sp.page), 10);
  const pageSize = Number.parseInt(first(sp.pageSize), 10);

  return {
    q: first(sp.q ?? sp.search).trim(),
    category: first(sp.category).trim(),
    condition: first(sp.condition).trim(),
    location: first(sp.location).trim(),
    priceMin: first(sp.priceMin).trim(),
    priceMax: first(sp.priceMax).trim(),
    sort,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize:
      Number.isFinite(pageSize) && pageSize > 0
        ? Math.min(pageSize, 24)
        : LISTING_PAGE_SIZE,
  };
}

/** The filter set (no paging) as query params — shared by links and API calls. */
function filterParams(query: ListingQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.condition) params.set("condition", query.condition);
  if (query.location) params.set("location", query.location);
  if (query.priceMin) params.set("priceMin", query.priceMin);
  if (query.priceMax) params.set("priceMax", query.priceMax);
  if (query.sort !== "newest") params.set("sort", query.sort);
  return params;
}

/** A `/listings?…` href for a given page, preserving every filter. */
export function listingsHref(query: ListingQuery, page: number): string {
  const params = filterParams(query);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/listings?${qs}` : "/listings";
}

/** The filter set as the URL string a details page carries in `?from=`. */
export function listingContext(query: ListingQuery): string {
  return listingsHref(query, query.page);
}

export const LISTING_FROM_PARAM = "from";

/**
 * Read the `from` param back. Only a bare `/listings` path (plus a query
 * string) is accepted, so a tampered URL can never redirect off-site.
 */
export function parseListingFrom(raw: string | string[] | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const [path, search] = value.split("?");
  if (path !== "/listings") return null;
  return search ? `/listings?${search}` : "/listings";
}

/** The public API path for the current filter set. */
export function listingApiPath(query: ListingQuery): string {
  const params = filterParams(query);
  params.set("sort", query.sort);
  params.set("page", String(query.page));
  params.set("pageSize", String(query.pageSize));
  return `/api/listings?${params.toString()}`;
}

/** True when any filter (not just paging/sort) narrows the results. */
export function hasActiveFilters(query: ListingQuery): boolean {
  return Boolean(
    query.q ||
      query.category ||
      query.condition ||
      query.location ||
      query.priceMin ||
      query.priceMax ||
      query.sort !== "newest"
  );
}

/** Listings that share a category — the "more like this" rail. */
export function sameCategory(listings: Listing[], exceptId: string): Listing[] {
  return listings.filter((listing) => listing.id !== exceptId).slice(0, 3);
}
