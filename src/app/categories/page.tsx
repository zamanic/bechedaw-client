import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, LayoutGrid } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { CategoryGrid, CategoryGridSkeleton } from "@/components/listings/category-card";
import { buttonVariants } from "@/components/ui/button";
import { serverFetch } from "@/lib/server-api";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse every Bechedaw category — electronics, furniture, vehicles, books, fashion and home appliances — with a live count of the moderated listings inside each one.",
};

/**
 * Categories index.
 *
 * Categories are the only taxonomy the marketplace uses, so this page doubles as
 * the site's map: one tile per category with the count of listings that are
 * currently live. The count comes from the API's `$lookup` aggregation, never
 * from a client-side filter over a partial list.
 */
export default function CategoriesPage() {
  return (
    <div className="bc-shell bc-section">
      <header className="max-w-3xl">
        <p className="bc-eyebrow">Shop by category</p>
        <h1 className="bc-h1 mt-3 font-bold text-ink">
          Six categories. Every listing checked before it appears.
        </h1>
        <p className="bc-body mt-4 text-muted-foreground">
          Pick where you want to look and we will take you straight to the live listings inside
          it. Counts below update as sellers publish and as items sell, so nothing here is a
          guess.
        </p>
        <div className="mt-6">
          <Link
            href="/listings"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 gap-2")}
          >
            Skip straight to all listings
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </header>

      <div className="mt-10">
        <Suspense fallback={<CategoryGridSkeleton />}>
          <CategoryTiles />
        </Suspense>
      </div>
    </div>
  );
}

/** Data band — streamed so the page shell and headline paint immediately. */
async function CategoryTiles() {
  const page = await serverFetch<{ data: Category[] }>("/api/categories");
  const categories = page?.data ?? [];

  if (categories.length === 0) {
    return (
      <EmptyState
        icon={LayoutGrid}
        title="No categories are open right now"
        description="Categories are managed by Bechedaw administrators. In the meantime you can still search everything that is currently listed."
        actionLabel="Browse all listings"
        actionHref="/listings"
      />
    );
  }

  return <CategoryGrid categories={categories} />;
}
