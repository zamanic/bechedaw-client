import { Skeleton } from "@/components/ui/skeleton";

/**
 * Route-level loading UI for Browse Listings — the same geometry the page
 * settles into, so the first paint never shifts.
 */
export default function ListingsLoading() {
  return (
    <div className="bc-shell bc-section">
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-12 w-full max-w-xl" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </div>
      <Skeleton className="mt-10 h-44 w-full rounded-2xl" />
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-72 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
