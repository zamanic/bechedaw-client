import { CategoryGridSkeleton } from "@/components/listings/category-card";

/** Route-level skeleton — matches the /categories header + tile grid exactly. */
export default function CategoriesLoading() {
  return (
    <div className="bc-shell bc-section">
      <div className="max-w-3xl space-y-4">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer h-10 w-full rounded-lg bg-muted" />
        <div className="bc-shimmer h-10 w-2/3 rounded-lg bg-muted" />
        <div className="bc-shimmer h-4 w-full rounded-md bg-muted" />
        <div className="bc-shimmer h-4 w-4/5 rounded-md bg-muted" />
        <div className="bc-shimmer h-10 w-56 rounded-lg bg-muted" />
      </div>
      <div className="mt-10">
        <CategoryGridSkeleton />
      </div>
    </div>
  );
}
