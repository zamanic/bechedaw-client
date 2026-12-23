import {
  BadgeCheck,
  BadgeX,
  Bell,
  CircleDollarSign,
  Package,
  Star,
  Store,
  Tag,
  Truck,
  type LucideIcon,
} from "lucide-react";

import type { NotificationType } from "@/lib/types";

/**
 * One icon per notification kind, plus the tone class its badge uses.
 *
 * Keyed by `NotificationType` so adding a type on the server fails the build
 * here until it has been given a face — a missing icon can never ship.
 */
export const NOTIFICATION_ICON: Record<NotificationType, LucideIcon> = {
  listing_approved: BadgeCheck,
  listing_rejected: BadgeX,
  seller_approved: Store,
  seller_rejected: BadgeX,
  order_placed: Package,
  payment_success: CircleDollarSign,
  order_status: Truck,
  price_drop: Tag,
  review: Star,
};

export const NOTIFICATION_TONE: Record<NotificationType, string> = {
  listing_approved: "bg-emerald-tint text-emerald",
  listing_rejected: "bg-status-failed/10 text-status-failed",
  seller_approved: "bg-emerald-tint text-emerald",
  seller_rejected: "bg-status-failed/10 text-status-failed",
  order_placed: "bg-amber-tint text-amber-ink",
  payment_success: "bg-emerald-tint text-emerald",
  order_status: "bg-status-shipped/10 text-status-shipped",
  price_drop: "bg-amber-tint text-amber-ink",
  review: "bg-status-confirmed/10 text-status-confirmed",
};

/** Fallback face for a type the client has not been told about yet. */
export const DEFAULT_NOTIFICATION_ICON = Bell;

/**
 * "just now" / "4m ago" / "3h ago" / "2d ago" / "12 Mar 2026".
 *
 * Everything older than a week reads as a date — "38d ago" is not a thing
 * anybody wants to do arithmetic on.
 */
export function relativeTime(iso: string | null): string {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";

  const seconds = Math.round((Date.now() - then) / 1000);
  if (seconds < 45) return "just now";

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Date(then).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
