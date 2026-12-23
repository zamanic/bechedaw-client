"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import {
  DEFAULT_NOTIFICATION_ICON,
  NOTIFICATION_ICON,
  NOTIFICATION_TONE,
  relativeTime,
} from "@/components/notifications/notification-meta";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ApiError, apiGet, apiPatch, apiPost } from "@/lib/api";
import type { Notification, Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";

type Feed = Paginated<Notification> & { unread: number };

const PREVIEW_SIZE = 6;

/**
 * The header's notification bell.
 *
 * It reads the same paginated feed the centre does, asking for just the newest
 * few — so the badge count and the list can never disagree. A failed fetch
 * leaves the last known feed on screen rather than breaking the header.
 */
export function NotificationBell({ className }: { className?: string }) {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  const reload = useCallback(async () => {
    try {
      const data = await apiGet<Feed>(`/api/notifications?pageSize=${PREVIEW_SIZE}`, true);
      setFeed(data);
    } catch {
      // Stay quiet — a stubborn network should not shout from the navbar.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (!cancelled) await reload();
    })();
    return () => {
      cancelled = true;
    };
  }, [open, reload]);

  async function markAllRead() {
    setBusy(true);
    try {
      await apiPost("/api/notifications/read-all", undefined, true);
      setFeed((current) =>
        current
          ? { ...current, unread: 0, data: current.data.map((item) => ({ ...item, isRead: true })) }
          : current
      );
      toast.success("All notifications marked as read.");
      await reload();
    } catch (thrown) {
      toast.error(
        thrown instanceof ApiError ? thrown.message : "Could not update your notifications."
      );
    } finally {
      setBusy(false);
    }
  }

  function markOneRead(id: string, isRead: boolean) {
    if (isRead) return;
    setFeed((current) =>
      current
        ? {
            ...current,
            unread: Math.max(0, current.unread - 1),
            data: current.data.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
          }
        : current
    );
    void apiPatch(`/api/notifications/${encodeURIComponent(id)}/read`, undefined, true).catch(
      () => null
    );
  }

  const unread = feed?.unread ?? 0;
  const items = feed?.data ?? [];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
            className={cn(
              "relative grid size-9 place-items-center rounded-full text-nav-label transition-colors hover:bg-white/10 hover:text-nav-label-active",
              className
            )}
          >
            <Bell className="size-4.5" aria-hidden />
            {unread > 0 ? (
              <span className="absolute -top-0.5 -right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-amber px-1 text-[10px] font-bold leading-none text-[#1a1204] tabular-nums">
                {unread > 9 ? "9+" : unread}
              </span>
            ) : null}
          </button>
        }
      />
      <DropdownMenuContent align="end" className="w-88 max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-ink">Notifications</p>
            <p className="text-xs text-muted-foreground">
              {unread > 0 ? `${unread} unread` : "You are all caught up"}
            </p>
          </div>
          {unread > 0 ? (
            <Button variant="ghost" size="sm" onClick={markAllRead} disabled={busy} className="gap-1.5">
              {busy ? (
                <Spinner className="size-3.5" />
              ) : (
                <CheckCheck className="size-3.5" aria-hidden />
              )}
              Mark all read
            </Button>
          ) : null}
        </div>
        <DropdownMenuSeparator className="my-0" />

        {loading && !feed ? (
          <div className="space-y-2 p-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bc-shimmer h-12 rounded-xl bg-muted" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <span className="grid size-11 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <Inbox className="size-5" aria-hidden />
            </span>
            <p className="text-sm font-medium text-ink">Nothing yet</p>
            <p className="text-xs text-muted-foreground">
              Order updates, moderation decisions and price drops land here.
            </p>
          </div>
        ) : (
          <ul className="max-h-88 overflow-y-auto py-1">
            {items.map((item) => {
              const Icon = NOTIFICATION_ICON[item.type] ?? DEFAULT_NOTIFICATION_ICON;
              return (
                <li key={item.id}>
                  <Link
                    href={item.link || "/notifications"}
                    onClick={() => markOneRead(item.id, item.isRead)}
                    className="flex items-start gap-3 px-4 py-2.5 transition-colors hover:bg-muted/60"
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl",
                        NOTIFICATION_TONE[item.type] ?? "bg-muted text-muted-foreground"
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-ink">{item.title}</span>
                        {!item.isRead ? (
                          <span
                            className="size-1.5 shrink-0 rounded-full bg-amber"
                            aria-label="Unread"
                          />
                        ) : null}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
                        {item.message}
                      </span>
                      <span className="mt-1 block text-[11px] text-muted-foreground">
                        {relativeTime(item.createdAt)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <DropdownMenuSeparator className="my-0" />
        <div className="p-2">
          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-center text-sm font-medium text-emerald transition-colors hover:bg-emerald-tint"
          >
            View all notifications
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
