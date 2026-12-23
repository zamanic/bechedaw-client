"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, CheckCheck } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Spinner } from "@/components/spinner";
import {
  DEFAULT_NOTIFICATION_ICON,
  NOTIFICATION_ICON,
  NOTIFICATION_TONE,
  relativeTime,
} from "@/components/notifications/notification-meta";
import { Button } from "@/components/ui/button";
import { ApiError, apiDelete, apiPatch, apiPost } from "@/lib/api";
import type { Notification } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The notification centre list.
 *
 * Mutations are optimistic-free on purpose: each row reports its own success
 * or failure, then asks the server to re-render (`router.refresh()`), so the
 * badge in the header and this list are always reading the same rows.
 */
export function NotificationList({ items }: { items: Notification[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <NotificationRow key={item.id} item={item} />
      ))}
    </ul>
  );
}

function NotificationRow({ item }: { item: Notification }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const Icon = NOTIFICATION_ICON[item.type] ?? DEFAULT_NOTIFICATION_ICON;

  async function markRead() {
    if (item.isRead) return;
    setBusy(true);
    try {
      await apiPatch(`/api/notifications/${encodeURIComponent(item.id)}/read`, undefined, true);
      router.refresh();
    } catch (thrown) {
      toast.error(thrown instanceof ApiError ? thrown.message : "Could not mark that as read.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(): Promise<boolean> {
    try {
      await apiDelete(`/api/notifications/${encodeURIComponent(item.id)}`, true);
      toast.success("Notification removed.");
      router.refresh();
      return true;
    } catch (thrown) {
      toast.error(thrown instanceof ApiError ? thrown.message : "Could not remove that notification.");
      return false;
    }
  }

  const body = (
    <>
      <span
        className={cn(
          "mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl",
          NOTIFICATION_TONE[item.type] ?? "bg-muted text-muted-foreground"
        )}
      >
        <Icon className="size-4.5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium text-ink">{item.title}</p>
          {!item.isRead ? (
            <span className="rounded-full bg-amber-tint px-2 py-0.5 text-[11px] font-semibold text-amber-ink">
              Unread
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{item.message}</p>
        <p className="mt-1.5 text-xs text-muted-foreground">{relativeTime(item.createdAt)}</p>
      </div>
      {item.link ? (
        <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      ) : null}
    </>
  );

  return (
    <li
      className={cn(
        "flex items-start gap-4 rounded-2xl bg-card p-4 ring-1 transition-colors sm:p-5",
        item.isRead ? "ring-foreground/10" : "ring-emerald/25"
      )}
    >
      {item.link ? (
        <Link
          href={item.link}
          onClick={markRead}
          className="flex min-w-0 flex-1 items-start gap-4"
        >
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-start gap-4">{body}</div>
      )}

      <div className="flex shrink-0 items-center gap-1">
        {!item.isRead ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={markRead}
            disabled={busy}
            className="gap-1.5 text-muted-foreground"
            aria-label="Mark as read"
          >
            {busy ? <Spinner className="size-3.5" /> : <Check className="size-3.5" aria-hidden />}
            <span className="hidden sm:inline">Read</span>
          </Button>
        ) : null}
        <ConfirmDialog
          triggerLabel="Remove"
          triggerVariant="ghost"
          triggerClassName="text-muted-foreground hover:text-status-failed"
          title="Remove this notification?"
          description="It disappears from your feed. This does not affect the order, listing or account it refers to."
          confirmLabel="Remove"
          destructive
          onConfirm={remove}
        />
      </div>
    </li>
  );
}

/** Header action for the centre: clear the whole unread badge in one call. */
export function MarkAllReadButton({ disabled }: { disabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      await apiPost("/api/notifications/read-all", undefined, true);
      toast.success("All notifications marked as read.");
      router.refresh();
    } catch (thrown) {
      toast.error(
        thrown instanceof ApiError ? thrown.message : "Could not update your notifications."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="lg"
      onClick={run}
      disabled={busy || disabled}
      className="h-11 gap-2"
    >
      {busy ? <Spinner /> : <CheckCheck className="size-4" aria-hidden />}
      Mark all read
    </Button>
  );
}
