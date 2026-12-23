"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { HeartOff } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { ApiError, apiDelete } from "@/lib/api";
import { cn } from "@/lib/utils";

/** Remove one saved listing from the wishlist page. */
export function WishlistRemove({
  listingId,
  title,
  className,
}: {
  listingId: string;
  title: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await apiDelete(`/api/users/wishlist/${listingId}`, true);
      toast.success(`Removed “${title}” from your wishlist.`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "We could not update your wishlist."
      );
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={remove}
      disabled={busy}
      aria-label={`Remove ${title} from wishlist`}
      className={cn("gap-2", className)}
    >
      {busy ? <Spinner /> : <HeartOff aria-hidden />}
      Remove
    </Button>
  );
}
