"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { ApiError, apiPatch } from "@/lib/api";
import type { ListingStatus } from "@/lib/types";

/**
 * The three moderation moves an administrator makes on a listing.
 *
 * Nothing here is trusted: `PATCH /api/listings/:id/approve|feature` re-checks
 * `verifyAdmin` and the reject path re-reads the listing before it writes.
 */
export function ListingModerationActions({
  listingId,
  title,
  status,
  isFeatured,
}: {
  listingId: string;
  title: string;
  status: ListingStatus;
  isFeatured: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<"approve" | "feature" | null>(null);

  const live = status === "active";

  async function approve(): Promise<void> {
    setBusy("approve");
    try {
      await apiPatch(`/api/listings/${listingId}/approve`, { approve: true }, true);
      toast.success("Listing approved — buyers can find it now.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not approve that listing.");
    } finally {
      setBusy(null);
    }
  }

  async function feature(): Promise<void> {
    setBusy("feature");
    try {
      await apiPatch(`/api/listings/${listingId}/feature`, { isFeatured: !isFeatured }, true);
      toast.success(isFeatured ? "Removed from the featured rail." : "Listing featured.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not update that listing.");
    } finally {
      setBusy(null);
    }
  }

  async function reject(note: string): Promise<boolean> {
    try {
      await apiPatch(
        `/api/listings/${listingId}/approve`,
        { approve: false, reason: note || undefined },
        true
      );
      toast.success("Listing rejected. The seller has been notified with your reason.");
      router.refresh();
      return true;
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not reject that listing.");
      return false;
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {busy === null && !live ? (
        <Button size="sm" onClick={approve} className="gap-1.5">
          <BadgeCheck aria-hidden />
          Approve
        </Button>
      ) : null}

      {busy === "approve" ? (
        <Button size="sm" disabled className="gap-1.5">
          <Spinner />
          Approving…
        </Button>
      ) : null}

      <ConfirmDialog
        triggerLabel={live ? "Take down" : "Reject"}
        triggerVariant="destructive"
        title={live ? `Take “${title}” down?` : `Reject “${title}”?`}
        description={
          live
            ? "The listing leaves the marketplace immediately and the seller is notified. You can approve it again at any time."
            : "The seller sees your reason on their listings page and must edit the listing before it can be reviewed again."
        }
        confirmLabel={live ? "Take it down" : "Reject listing"}
        cancelLabel="Keep as is"
        destructive
        withNote
        noteLabel="Reason (shown to the seller)"
        notePlaceholder="e.g. The photographs do not show the actual item."
        onConfirm={reject}
      />

      {live ? (
        <Button
          size="sm"
          variant="outline"
          onClick={feature}
          disabled={busy !== null}
          className="gap-1.5"
        >
          {busy === "feature" ? <Spinner /> : isFeatured ? <Star aria-hidden /> : <Sparkles aria-hidden />}
          {isFeatured ? "Unfeature" : "Feature"}
        </Button>
      ) : null}
    </div>
  );
}
