"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";

import { Spinner } from "@/components/spinner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/**
 * Dashboard list controls. Like the Browse page, the URL is the source of
 * truth — these only rewrite the query string and let the server re-run the
 * MongoDB query. Nothing is ever filtered in the browser.
 */

export interface FilterOption {
  value: string;
  label: string;
}

/** Write one query param and reset to page 1 (a filtered list rarely has the same pages). */
function useParamWriter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function write(entries: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(entries)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  return { write, isPending };
}

export function DashboardSelectFilter({
  param,
  value,
  options,
  allLabel,
  label,
  className,
}: {
  param: string;
  value: string;
  options: FilterOption[];
  /** Provide to offer an "everything" choice; omit for a required filter. */
  allLabel?: string;
  label: string;
  className?: string;
}) {
  const { write, isPending } = useParamWriter();
  const id = `dash-filter-${param}`;

  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="flex items-center gap-2 text-xs text-muted-foreground">
        {label}
        {isPending ? <Spinner className="size-3" /> : null}
      </Label>
      <Select value={value} onValueChange={(next) => write({ [param]: next ?? "" })}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue>
            {(selected) =>
              options.find((option) => option.value === selected)?.label ??
              allLabel ??
              options[0]?.label ??
              ""
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {allLabel ? <SelectItem value="">{allLabel}</SelectItem> : null}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

const DEBOUNCE_MS = 350;

/** Debounced text search that commits `?q=` once the visitor stops typing. */
export function DashboardSearchFilter({
  param = "q",
  value,
  placeholder,
  label,
  className,
}: {
  param?: string;
  value: string;
  placeholder: string;
  label: string;
  className?: string;
}) {
  const { write, isPending } = useParamWriter();
  const [term, setTerm] = useState(value);
  const [synced, setSynced] = useState(value);

  // The URL can change from elsewhere (back button, a link) — re-seed the box.
  if (synced !== value) {
    setSynced(value);
    setTerm(value);
  }

  useEffect(() => {
    if (term === value) return;
    const timeout = window.setTimeout(() => write({ [param]: term.trim() }), DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [term, value, param, write]);

  const id = `dash-search-${param}`;

  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="flex items-center gap-2 text-xs text-muted-foreground">
        {label}
        {isPending ? <Spinner className="size-3" /> : null}
      </Label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          id={id}
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder={placeholder}
          className="pl-8"
        />
      </div>
    </div>
  );
}

/** A quiet "the list is refetching" line for the toolbar's right edge. */
export function FilterPendingHint({ pending }: { pending: boolean }) {
  if (!pending) return null;
  return (
    <p className="flex items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
      <SlidersHorizontal className="size-3.5 text-emerald" aria-hidden />
      <Spinner className="size-3.5" />
      Refreshing…
    </p>
  );
}

/** Native date picker bound to one URL query param (e.g. dateFrom / dateTo). */
export function DashboardDateFilter({
  param,
  value,
  label,
  className,
}: {
  param: string;
  value: string;
  label: string;
  className?: string;
}) {
  const { write, isPending } = useParamWriter();
  const id = `dash-date-${param}`;

  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="flex items-center gap-2 text-xs text-muted-foreground">
        {label}
        {isPending ? <Spinner className="size-3" /> : null}
      </Label>
      <Input
        id={id}
        type="date"
        value={value}
        onChange={(event) => write({ [param]: event.target.value })}
        className="bg-card"
      />
    </div>
  );
}
