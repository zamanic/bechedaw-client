"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GitCompareArrows, Trash2, X } from "lucide-react";

import { ListingImage } from "@/components/listings/listing-image";
import { ConditionBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  clearCompare,
  removeFromCompare,
  useCompare,
  type CompareEntry,
} from "@/lib/compare-store";
import { fadeUp } from "@/lib/motion/variants";
import { categoryTint, formatBDT } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The compare tray: a floating counter that opens the side-by-side sheet.
 * Mounted in the root layout so a shortlist survives page-to-page browsing.
 */

const ROWS: { label: string; render: (entry: CompareEntry) => ReactNode }[] = [
  {
    label: "Price",
    render: (entry) => (
      <span className="tnum font-heading text-base font-bold text-ink">
        {formatBDT(entry.price)}
      </span>
    ),
  },
  { label: "Condition", render: (entry) => <ConditionBadge condition={entry.condition} /> },
  { label: "Category", render: (entry) => entry.categoryName || "Uncategorised" },
  { label: "Location", render: (entry) => entry.location || "Bangladesh" },
  { label: "Seller", render: (entry) => entry.sellerName || "Bechedaw seller" },
];

export function CompareTray() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const items = useCompare();

  return (
    <>
      <AnimatePresence>
        {items.length > 0 ? (
          <motion.div
            key="compare-tray"
            initial={reduce ? false : "hidden"}
            animate={reduce ? undefined : "show"}
            exit={reduce ? undefined : "exit"}
            variants={reduce ? undefined : fadeUp}
            className="fixed bottom-5 left-4 right-20 z-40 sm:right-auto sm:left-6 sm:bottom-6"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-cta px-3 py-2.5 text-cta-ink shadow-xl shadow-black/15 ring-1 ring-white/10">
              <GitCompareArrows className="size-4.5 shrink-0" aria-hidden />

              <ul className="flex items-center gap-1" aria-label="Listings in the compare tray">
                {items.map((entry) => (
                  <li key={entry.id} className="relative">
                    <span className="block size-8 overflow-hidden rounded-lg ring-1 ring-white/20">
                      <ListingImage src={entry.image} alt={entry.title} />
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCompare(entry.id)}
                      aria-label={`Remove ${entry.title} from compare`}
                      className="absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-amber text-[10px] font-bold text-[#1a1204] transition-transform hover:scale-110"
                    >
                      <X className="size-2.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>

              <span className="hidden text-xs font-medium text-cta-ink-soft sm:inline">
                {items.length} of 4
              </span>

              <Button
                type="button"
                size="sm"
                onClick={() => setOpen(true)}
                className="ml-auto gap-1.5 bg-white/12 text-cta-ink hover:bg-white/20"
              >
                Compare
              </Button>

              <button
                type="button"
                onClick={clearCompare}
                aria-label="Clear the compare tray"
                className="grid size-7 shrink-0 place-items-center rounded-full text-cta-ink-soft transition-colors hover:bg-white/10 hover:text-cta-ink"
              >
                <Trash2 className="size-3.5" aria-hidden />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full gap-0 sm:max-w-3xl">
          <SheetHeader className="border-b border-border/70 pr-12">
            <SheetTitle className="font-heading text-lg font-semibold">
              Compare listings
            </SheetTitle>
            <SheetDescription>
              The same facts for every shortlisted listing, side by side. Prices come straight from
              each seller.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-auto p-4">
            {items.length === 0 ? (
              <p className="rounded-xl bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
                Your compare tray is empty. Add listings from any listing page.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[34rem] border-collapse text-sm">
                  <thead>
                    <tr>
                      <th className="w-24 align-top" />
                      {items.map((entry) => (
                        <th key={entry.id} className="p-2 align-top text-left font-normal">
                          <Link
                            href={`/listings/${entry.id}`}
                            onClick={() => setOpen(false)}
                            className="group block"
                          >
                            <span
                              className={cn(
                                "block aspect-[4/3] w-full overflow-hidden rounded-xl",
                                categoryTint(entry.categoryName)
                              )}
                            >
                              <ListingImage src={entry.image} alt={entry.title} />
                            </span>
                            <span className="mt-2 block line-clamp-2 text-sm font-semibold text-ink group-hover:underline">
                              {entry.title}
                            </span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCompare(entry.id)}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-status-failed"
                          >
                            <X className="size-3" aria-hidden />
                            Remove
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map((row) => (
                      <tr key={row.label} className="border-t border-border/70">
                        <th
                          scope="row"
                          className="py-3 pr-3 text-left align-top text-xs font-medium tracking-wide text-muted-foreground uppercase"
                        >
                          {row.label}
                        </th>
                        {items.map((entry) => (
                          <td key={entry.id} className="p-2 pb-3 align-top text-ink">
                            {row.render(entry)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {items.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 p-4">
              <Button type="button" variant="ghost" onClick={clearCompare} className="gap-1.5">
                <Trash2 className="size-4" aria-hidden />
                Clear tray
              </Button>
              <Link
                href="/listings"
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
              >
                Keep browsing
              </Link>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
