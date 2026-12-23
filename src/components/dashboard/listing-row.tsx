import Link from "next/link";
import { Eye, Pencil } from "lucide-react";

import { ListingDelete } from "@/components/dashboard/listing-delete";
import { ListingImage } from "@/components/listings/listing-image";
import { ListingStatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { formatBDT, formatDate, type Listing } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * One row of the seller's own inventory. The owner view of a listing carries
 * fields a buyer never sees — `status`, `views` and `rejectionReason` — and the
 * reason is shown in place, so a rejected listing explains itself instead of
 * just wearing a badge.
 */
export function ListingRow({ listing }: { listing: Listing }) {
  return (
    <li className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="hidden size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:block">
          <ListingImage src={listing.image} alt={listing.title} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-medium text-ink">{listing.title}</p>
            <ListingStatusBadge status={listing.status} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {listing.categoryName || "Uncategorised"} · {listing.location} ·{" "}
            {formatDate(listing.createdAt)}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Eye className="size-3.5" aria-hidden />
            {listing.views.toLocaleString("en-US")} view{listing.views === 1 ? "" : "s"}
          </p>

          {listing.status === "rejected" && listing.rejectionReason ? (
            <p className="mt-3 rounded-lg bg-status-failed/10 px-3 py-2 text-xs leading-relaxed text-status-failed">
              <span className="font-semibold">Rejected: </span>
              {listing.rejectionReason}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
          <span className="font-heading font-semibold text-ink tabular-nums">
            {formatBDT(listing.price)}
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/seller/listings/${listing.id}/edit`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
            >
              <Pencil aria-hidden />
              Edit
            </Link>
            <ListingDelete listingId={listing.id} title={listing.title} />
          </div>
        </div>
      </div>
    </li>
  );
}
