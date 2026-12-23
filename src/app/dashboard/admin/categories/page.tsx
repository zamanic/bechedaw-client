import type { Metadata } from "next";
import { Suspense } from "react";
import { Tags } from "lucide-react";

import { CategoryManager } from "@/components/dashboard/category-manager";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/empty-state";
import { requireAdmin } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "Categories",
  robots: { index: false, follow: false },
};

/**
 * Admin category management. `?all=true` is the point of this screen — the
 * public list hides disabled categories, and an administrator has to see them
 * to switch them back on.
 */
export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<CategoriesSkeleton />}>
      <CategoryBoard />
    </Suspense>
  );
}

async function CategoryBoard() {
  await requireAdmin();
  const result = await serverFetch<{ data: Category[] }>("/api/categories?all=true", {
    auth: true,
  });

  const categories = result?.data ?? [];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin · Catalogue"
        title="Categories."
        description="The six shelves the marketplace is arranged on. Renaming a category updates its URL; hiding one keeps its listings but removes it from the listing form."
      />

      {!result ? (
        <EmptyState
          icon={Tags}
          title="We could not load the categories"
          description="The catalogue service did not respond just now. Nothing has changed — reload the page to try again."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : (
        <CategoryManager categories={categories} />
      )}
    </div>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-36 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-52 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="flex justify-end">
        <div className="bc-shimmer h-11 w-36 rounded-lg bg-muted" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bc-shimmer h-52 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
