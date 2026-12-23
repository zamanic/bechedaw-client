"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiPatch, apiPost } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * The lifecycle buttons an order detail can offer. Which ones render is decided
 * by the page from `order.status` — the server re-checks the same rules, so a
 * stale tab can never talk the API into an illegal transition.
 */
export function OrderActions({
  orderId,
  canCancel,
  canDeliver,
}: {
  orderId: string;
  canCancel: boolean;
  canDeliver: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<"cancel" | "deliver" | null>(null);

  async function cancel() {
    setBusy("cancel");
    try {
      await apiPatch(`/api/orders/${orderId}/cancel`, { reason: reason.trim() }, true);
      toast.success("Order cancelled. The seller has been notified.");
      setOpen(false);
      setReason("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not cancel this order.");
    } finally {
      setBusy(null);
    }
  }

  async function deliver() {
    setBusy("deliver");
    try {
      await apiPatch(`/api/orders/${orderId}/deliver`, {}, true);
      toast.success("Delivery confirmed. You can now leave a review.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not confirm delivery.");
    } finally {
      setBusy(null);
    }
  }

  if (!canCancel && !canDeliver) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canDeliver ? (
        <Button size="lg" onClick={deliver} disabled={busy !== null} className="h-11 gap-2">
          {busy === "deliver" ? <Spinner /> : <Truck aria-hidden />}
          Confirm delivery
        </Button>
      ) : null}

      {canCancel ? (
        <Button
          size="lg"
          variant="outline"
          onClick={() => setOpen(true)}
          disabled={busy !== null}
          className="h-11 gap-2"
        >
          <XCircle aria-hidden />
          Cancel order
        </Button>
      ) : null}

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>
              The seller is notified immediately and the listing stays available to other buyers.
              Cancelling cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="cancel-reason">Reason (optional)</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              maxLength={200}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Found the same item closer to home…"
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy === "cancel"}>Keep the order</AlertDialogCancel>
            <AlertDialogAction
              onClick={cancel}
              disabled={busy === "cancel"}
              className="gap-2 bg-status-failed text-white hover:bg-status-failed/90"
            >
              {busy === "cancel" ? <Spinner /> : null}
              Yes, cancel it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/**
 * The one place a review can be written: a delivered order's detail page
 * (BINV-007 — one review per delivered order, by that order's buyer).
 */
export function ReviewComposer({
  orderId,
  listingTitle,
}: {
  orderId: string;
  listingTitle: string;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit() {
    if (rating < 1) {
      setError("Choose a star rating first.");
      return;
    }
    if (comment.trim().length < 5) {
      setError("Add a short note (at least 5 characters) so other buyers can judge.");
      return;
    }

    setError("");
    setPending(true);
    try {
      await apiPost("/api/reviews", { orderId, rating, comment: comment.trim() }, true);
      toast.success("Thanks — your review is live.");
      router.refresh();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "We could not save your review.";
      setError(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  const active = hovered || rating;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium text-ink">How was “{listingTitle}”?</p>
        <div className="mt-2 flex items-center gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value > 1 ? "s" : ""}`}
              onMouseEnter={() => setHovered(value)}
              onMouseLeave={() => setHovered(0)}
              onFocus={() => setHovered(value)}
              onBlur={() => setHovered(0)}
              onClick={() => {
                setRating(value);
                setError("");
              }}
              className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-emerald/40 focus-visible:outline-none"
            >
              <Star
                className={cn(
                  "size-6 transition-colors",
                  value <= active ? "fill-amber-ink text-amber-ink" : "text-muted-foreground"
                )}
                aria-hidden
              />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="review-comment">Your review</Label>
        <Textarea
          id="review-comment"
          rows={4}
          maxLength={800}
          value={comment}
          onChange={(event) => {
            setComment(event.target.value);
            if (error) setError("");
          }}
          placeholder="Was the item as described? How was the handover?"
          aria-invalid={Boolean(error)}
        />
        {error ? (
          <p role="alert" className="text-sm text-status-failed">
            {error}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            {comment.trim().length}/800 characters · reviews cannot be edited, only deleted.
          </p>
        )}
      </div>

      <Button size="lg" onClick={submit} disabled={pending} className="h-11 gap-2">
        {pending ? <Spinner /> : <Star aria-hidden />}
        Publish review
      </Button>
    </div>
  );
}
