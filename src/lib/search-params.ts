/**
 * Small reading helpers for `searchParams` in server components.
 *
 * Next hands them over as `string | string[] | undefined`, so every dashboard
 * list page needs the same normalisation. Keeping it here means a filter can
 * never be parsed two different ways on two pages.
 */

/** The shape Next passes into a page's `searchParams` prop. */
export type RawSearchParams = Record<string, string | string[] | undefined>;

/** First value of a possibly-repeated query parameter ("" when absent). */
export function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/** A 1-based page number — `?page=-3` and `?page=abc` both read as page 1. */
export function pageParam(value: string | string[] | undefined): number {
  const parsed = Number.parseInt(firstParam(value), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

/**
 * Build a query string from a partial record, dropping empty values.
 * (`/api/…?` when everything is empty is fine — Express ignores it.)
 */
export function queryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    search.set(key, String(value));
  }
  return search.toString();
}
