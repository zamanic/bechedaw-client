"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getClientJwtToken } from "@/lib/auth-client";
import { ApiError, apiDelete, apiGet, apiPost } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * One shared wishlist cache for every listing card on the page: the first card
 * loads `/api/users/wishlist`, all other cards reuse the same Set, and a toggle
 * updates it in place so hearts stay consistent across home, browse and detail.
 * Null means "no session / not loaded" and is cleared whenever the token is gone.
 */
let savedIdsPromise: Promise<Set<string> | null> | null = null;
/** Synchronous snapshot so a `router.refresh()` remount never flickers back to unsaved. */
let savedIdsSnapshot: Set<string> | null = null;

function loadSavedIds(): Promise<Set<string> | null> {
  if (!savedIdsPromise) {
    savedIdsPromise = apiGet<{ data: { id: string }[] }>("/api/users/wishlist", true)
      .then((res) => {
        savedIdsSnapshot = new Set((res?.data ?? []).map((item) => String(item.id)));
        return savedIdsSnapshot;
      })
      .catch(() => null);
  }
  return savedIdsPromise;
}

function clearSavedIds() {
  savedIdsPromise = null;
  savedIdsSnapshot = null;
}

/**
 * Save / unsave a listing (real MongoDB wishlist + price-drop snapshot).
 *
 * `iconOnly` renders the compact circular heart button on a listing card,
 * matching the live reference (`aria-label="Add to wishlist"` / `"Remove from
 * wishlist"`). Signed-out visitors are sent to `/login?redirectTo=...` instead
 * of a button that always fails.
 */
export function WishlistButton({
  listingId,
  initialSaved,
  signedIn,
  iconOnly = false,
  className,
}: {
  listingId: string;
  /** Known saved state from the server (detail page); otherwise auto-hydrated. */
  initialSaved?: boolean;
  /** Known auth state from the server; otherwise auto-detected from the JWT. */
  signedIn?: boolean;
  iconOnly?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState(
    () => initialSaved ?? savedIdsSnapshot?.has(listingId) ?? false
  );
  const [authed, setAuthed] = useState(signedIn);
  const [busy, setBusy] = useState(false);

  // Hydrate card hearts from the DB once per client load; detail pages that
  // already pass `signedIn`/`initialSaved` do not need a second request.
  useEffect(() => {
    if (signedIn !== undefined || typeof window === "undefined") return;
    let cancelled = false;
    getClientJwtToken()
      .then((token) => {
        if (!token) {
          clearSavedIds();
          if (!cancelled) setAuthed(false);
          return;
        }
        if (cancelled) return;
        setAuthed(true);
        return loadSavedIds().then((ids) => {
          if (!cancelled && ids) setSaved(ids.has(listingId));
        });
      })
      .catch(() => {
        if (!cancelled) setAuthed(false);
      });
    return () => {
      cancelled = true;
    };
  }, [listingId, signedIn]);

  async function toggle() {
    if (authed === false) {
      toast.error("Sign in to save items to your wishlist.");
      router.push(`/login?redirectTo=${encodeURIComponent(pathname)}`);
      return;
    }

    const next = !saved;
    setBusy(true);
    try {
      // If the auth state was not hydrated yet, ask for a token now.
      const token = await getClientJwtToken();
      if (!token) {
        clearSavedIds();
        setAuthed(false);
        toast.error("Sign in to save items to your wishlist.");
        router.push(`/login?redirectTo=${encodeURIComponent(pathname)}`);
        return;
      }
      const ids = await loadSavedIds();
      if (next) {
        await apiPost(`/api/users/wishlist/${listingId}`, undefined, true);
        ids?.add(listingId);
        toast.success("Saved. We'll tell you if the price drops.");
      } else {
        await apiDelete(`/api/users/wishlist/${listingId}`, true);
        ids?.delete(listingId);
        toast.success("Removed from your wishlist.");
      }
      setAuthed(true);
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

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={saved}
        className={cn(
          "absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-white text-foreground shadow-sm transition-transform hover:scale-105 disabled:opacity-60",
          className
        )}
      >
        <Heart
          className="size-[17px]"
          fill={saved ? "currentColor" : "none"}
          aria-hidden
        />
      </button>
    );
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
