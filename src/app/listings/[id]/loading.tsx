import { ListingDetailSkeleton } from "@/components/listings/listing-detail-skeleton";

/** Route-level loading UI — the details page's own geometry, streamed early. */
export default function ListingDetailLoading() {
  return (
    <div className="bc-shell bc-section">
      <ListingDetailSkeleton />
    </div>
  );
}
