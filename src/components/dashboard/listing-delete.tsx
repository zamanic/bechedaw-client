"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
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
import { ApiError, apiDelete } from "@/lib/api";

/**
 * Withdraw one of the seller's own listings.
 *
 * The API decides what "delete" means: a listing that has never been ordered is
 * erased, one with order history is soft-deleted so buyers keep their records.
 * Both look identical from here.
 */
export function ListingDelete({ listingId, title }: { listingId: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await apiDelete(`/api/listings/${listingId}`, true);
      toast.success("Listing removed.");
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not remove that listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        aria-label={`Remove ${title}`}
        className="text-muted-foreground hover:bg-status-failed/10 hover:text-status-failed"
      >
        <Trash2 aria-hidden />
        Remove
      </Button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove “{title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              If this listing already has orders it is withdrawn from the marketplace instead of
              erased, so buyers keep their order history. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={remove}
              disabled={busy}
              className="gap-2 bg-status-failed text-white hover:bg-status-failed/90"
            >
              {busy ? <Spinner /> : null}
              Remove listing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
