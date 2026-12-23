"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Star } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError, apiDelete } from "@/lib/api";
import { formatDateTime, type AdminReviewRow } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Review moderation reads before it removes. The queue shows a truncated
 * comment, so an administrator opens the full text in a dialog — where the
 * takedown lives — rather than deleting from a summary line.
 */
export function ReviewModeration({ review }: { review: AdminReviewRow }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await apiDelete(`/api/admin/reviews/${review.id}`, true);
      toast.success("Review removed from the marketplace.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not remove that review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Read
      </Button>

      <Dialog open={open} onOpenChange={(next) => (busy ? null : setOpen(next))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Review by {review.buyerName || "a buyer"}</DialogTitle>
            <DialogDescription>{formatDateTime(review.createdAt)}</DialogDescription>
          </DialogHeader>

          <Rating value={review.rating} />

          <p className="max-h-64 overflow-y-auto rounded-xl bg-secondary/50 p-4 text-sm leading-relaxed whitespace-pre-wrap text-ink">
            {review.comment || "This buyer left a rating without a written comment."}
          </p>

          {review.listingId ? (
            <Link
              href={`/listings/${review.listingId}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline"
            >
              Open the listing
              <ExternalLink className="size-3.5" aria-hidden />
            </Link>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              Close
            </Button>
            <Button
              onClick={remove}
              disabled={busy}
              className="gap-2 bg-status-failed text-white hover:bg-status-failed/90"
            >
              {busy ? <Spinner /> : null}
              Remove review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Five stars, filled up to `value` — the same shape a buyer sees. */
export function Rating({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn("flex items-center gap-1", className)}
      aria-label={`${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((step) => (
        <Star
          key={step}
          className={cn(
            "size-4",
            step <= Math.round(value)
              ? "fill-amber-ink text-amber-ink"
              : "text-muted-foreground/50"
          )}
          aria-hidden
        />
      ))}
      <span className="ml-1 text-sm font-medium text-ink tabular-nums">{value.toFixed(1)}</span>
    </span>
  );
}
