"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BD_LOCATIONS, CONDITION_LABEL, CONDITIONS } from "@/lib/types";

import {
  hasActiveFilters,
  LISTING_SORTS,
  listingsHref,
  parseListingQuery,
  type ListingQuery,
} from "./listing-query";
import { useResultsPending } from "./results-pending";

/**
 * The Browse Listings filter bar.
 *
 * The URL is the single source of truth: this component never filters a local
 * array, it only rewrites `?q=…&category=…&page=…` and lets the server re-run
 * the MongoDB query. Text fields keep local state so typing stays instant and
 * commit on a short debounce; selects navigate immediately.
 */
const DEBOUNCE_MS = 350;

export interface FilterCategory {
  name: string;
  slug: string;
}

export function ListingFilters({
  total,
  categories,
}: {
  total: number | null;
  categories: FilterCategory[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = parseListingQuery(Object.fromEntries(searchParams.entries()));
  // Keeps the results swap a transition: the inputs below never unmount, so
  // typing keeps focus while the grid beneath swaps to skeletons.
  const [isPending, startTransition] = useTransition();
  const { setPending } = useResultsPending();

  useEffect(() => {
    setPending(isPending);
  }, [isPending, setPending]);

  const [q, setQ] = useState(query.q);
  const [location, setLocation] = useState(query.location);
  const [priceMin, setPriceMin] = useState(query.priceMin);
  const [priceMax, setPriceMax] = useState(query.priceMax);
  const [syncedQuery, setSyncedQuery] = useState(query);

  // Re-sync the text fields when the URL changes from elsewhere — the back
  // button, a home category tile, the pagination links or "Clear all". Compare a
  // snapshot against the live URL and reset only when it actually drifted, so
  // typing (where the URL lags the field) never trips it.
  if (
    syncedQuery.q !== query.q ||
    syncedQuery.location !== query.location ||
    syncedQuery.priceMin !== query.priceMin ||
    syncedQuery.priceMax !== query.priceMax
  ) {
    setSyncedQuery(query);
    setQ(query.q);
    setLocation(query.location);
    setPriceMin(query.priceMin);
    setPriceMax(query.priceMax);
  }

  useEffect(() => {
    if (
      q === query.q &&
      location === query.location &&
      priceMin === query.priceMin &&
      priceMax === query.priceMax
    ) {
      return;
    }
    const timeout = window.setTimeout(() => {
      const current = parseListingQuery(Object.fromEntries(searchParams.entries()));
      startTransition(() => {
        router.replace(
          listingsHref({ ...current, q, location, priceMin, priceMax, page: 1 }, 1),
          { scroll: false }
        );
      });
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [q, location, priceMin, priceMax, query, searchParams, router, startTransition]);

  /** Apply one filter immediately, keeping every other filter (and live text). */
  function navigate(patch: Partial<ListingQuery>) {
    const current = parseListingQuery(Object.fromEntries(searchParams.entries()));
    const next: ListingQuery = { ...current, q, location, priceMin, priceMax, ...patch, page: 1 };
    startTransition(() => {
      router.replace(listingsHref(next, 1), { scroll: false });
    });
  }

  function clearAll() {
    setQ("");
    setLocation("");
    setPriceMin("");
    setPriceMax("");
    startTransition(() => {
      router.replace("/listings", { scroll: false });
    });
  }

  return (
    <section
      aria-label="Filter listings"
      className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_16rem] lg:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="filter-q" className="text-xs text-muted-foreground">
            Search
          </Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="filter-q"
              type="search"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search items, brands or tags"
              className="pl-8"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-sort" className="text-xs text-muted-foreground">
            Sort by
          </Label>
          <Select
            value={query.sort}
            onValueChange={(value) => navigate({ sort: (value ?? "newest") as ListingQuery["sort"] })}
          >
            <SelectTrigger id="filter-sort" className="w-full">
              <SelectValue>
                {(value) =>
                  LISTING_SORTS.find((sort) => sort.value === value)?.label ?? "Newest first"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {LISTING_SORTS.map((sort) => (
                <SelectItem key={sort.value} value={sort.value}>
                  {sort.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-1.5">
          <Label htmlFor="filter-category" className="text-xs text-muted-foreground">
            Category
          </Label>
          <Select
            value={query.category}
            onValueChange={(value) => navigate({ category: value ?? "" })}
          >
            <SelectTrigger id="filter-category" className="w-full">
              <SelectValue>
                {(value) =>
                  categories.find((category) => category.slug === value)?.name ??
                  "All categories"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All categories</SelectItem>
              {categories.map((category) => (
                // The API matches `categorySlug`, so the value is the slug while
                // the label stays the human name.
                <SelectItem key={category.slug} value={category.slug}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-condition" className="text-xs text-muted-foreground">
            Condition
          </Label>
          <Select
            value={query.condition}
            onValueChange={(value) => navigate({ condition: value ?? "" })}
          >
            <SelectTrigger id="filter-condition" className="w-full">
              <SelectValue>{(value) => (value ? String(value) : "Any condition")}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Any condition</SelectItem>
              {CONDITIONS.map((condition) => (
                <SelectItem key={condition} value={condition}>
                  {CONDITION_LABEL[condition]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-location" className="text-xs text-muted-foreground">
            Location
          </Label>
          <Input
            id="filter-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="e.g. Dhaka"
            list="filter-location-options"
          />
          <datalist id="filter-location-options">
            {BD_LOCATIONS.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-min" className="text-xs text-muted-foreground">
            Min price
          </Label>
          <Input
            id="filter-min"
            type="number"
            inputMode="numeric"
            min={0}
            value={priceMin}
            onChange={(event) => setPriceMin(event.target.value)}
            placeholder="৳ 0"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-max" className="text-xs text-muted-foreground">
            Max price
          </Label>
          <Input
            id="filter-max"
            type="number"
            inputMode="numeric"
            min={0}
            value={priceMax}
            onChange={(event) => setPriceMax(event.target.value)}
            placeholder="Any"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          {isPending ? (
            <>
              <SlidersHorizontal className="size-3.5 text-emerald" aria-hidden />
              <Spinner className="size-3.5" /> Updating results…
            </>
          ) : total === null ? (
            "Loading results…"
          ) : (
            `${total} listing${total === 1 ? "" : "s"} found`
          )}
        </p>
        {hasActiveFilters(query) ? (
          <Button type="button" variant="ghost" size="sm" onClick={clearAll}>
            <X /> Clear all
          </Button>
        ) : null}
      </div>
    </section>
  );
}
