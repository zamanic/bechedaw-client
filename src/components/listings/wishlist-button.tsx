"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ApiError, apiDelete, apiPost } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * Save / unsave a listing (Assignment 10 optional: wishlist + price-drop).
 *
 * The server snapshots the price on save, so a later drop can be flagged on the
 * wishlist page. Signed-out visitors are sent to sign in rather than shown a
 * button that always fails.
 */
export function WishlistButton({
  listingId,
  initialSaved = false,
  signedIn,
  className,
}: {
  listingId: string;
  initialSaved?: boolean;
  signedIn: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!signedIn) {
      toast.error("Sign in to save items to your wishlist.");
      router.push("/sign-in");
      return;
    }

    const next = !saved;
    setBusy(true);
    try {
      if (next) {
        await apiPost(`/api/users/wishlist/${listingId}`, undefined, true);
        toast.success("Saved. We'll tell you if the price drops.");
      } else {
        await apiDelete(`/api/users/wishlist/${listingId}`, true);
        toast.success("Removed from your wishlist.");
      }
      setSaved(next);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "We couldn't update your wishlist."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      className={cn("w-full", className)}
    >
      <Heart className={saved ? "fill-emerald text-emerald" : undefined} aria-hidden />
      {saved ? "Saved to wishlist" : "Save to wishlist"}
    </Button>
  );
}
