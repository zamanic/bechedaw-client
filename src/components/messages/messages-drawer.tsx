"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, MessagesSquare, Send } from "lucide-react";
import { toast } from "sonner";

import { ListingImage } from "@/components/listings/listing-image";
import { relativeTime } from "@/components/notifications/notification-meta";
import { OrderStatusBadge } from "@/components/status-badge";
import { Spinner } from "@/components/spinner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ApiError, apiGet, apiPost, qs } from "@/lib/api";
import type { OrderStatus, Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The header's messages drawer (build plan §8 — polling, not sockets).
 *
 * One thread per order, buyer ↔ seller. The badge polls a single cheap
 * `countDocuments`; opening the drawer switches to a 15s thread poll and a 5s
 * message poll, and closing it stops every timer so an idle tab does nothing.
 */

interface Thread {
  orderId: string;
  orderStatus: OrderStatus;
  listingTitle: string;
  listingImage: string;
  counterpartyName: string;
  counterpartyRole: "buyer" | "seller";
  lastMessage: string;
  lastSenderId: string;
  lastAt: string | null;
  unread: number;
}

interface ChatMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  fromMe: boolean;
  body: string;
  createdAt: string | null;
}

const BADGE_POLL_MS = 45_000;
const THREAD_POLL_MS = 15_000;
const MESSAGE_POLL_MS = 5_000;

/** Returns null on a failed poll so a hiccup never blanks the badge. */
async function readUnreadCount(): Promise<number | null> {
  try {
    const data = await apiGet<{ unread: number }>("/api/messages/unread", true);
    return data?.unread ?? 0;
  } catch {
    return null;
  }
}

export function MessagesDrawer({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);

  const loadThreads = useCallback(async () => {
    try {
      const data = await apiGet<{ data: Thread[]; unread: number }>("/api/messages/threads", true);
      setThreads(data?.data ?? []);
      setUnread(data?.unread ?? 0);
    } catch {
      // Stay quiet — a stubborn network must not shout from the navbar.
    }
  }, []);

  const loadMessages = useCallback(async (orderId: string) => {
    try {
      const data = await apiGet<Paginated<ChatMessage>>(
        `/api/messages?${qs({ orderId, pageSize: 50 })}`,
        true
      );
      setMessages(data?.data ?? []);
    } catch {
      // Keep the last good thread on screen rather than clearing it.
    }
  }, []);

  /* The badge lives outside the drawer, so it polls from the moment the header mounts. */
  useEffect(() => {
    let cancelled = false;
    const tick = async () => {
      const count = await readUnreadCount();
      if (!cancelled && count !== null) setUnread(count);
    };
    void tick();
    const timer = window.setInterval(() => void tick(), BADGE_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      if (!cancelled) await loadThreads();
    })();
    const timer = window.setInterval(() => {
      if (!cancelled) void loadThreads();
    }, THREAD_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [open, loadThreads]);

  useEffect(() => {
    if (!open || !activeOrderId) return;
    let cancelled = false;
    void (async () => {
      if (!cancelled) await loadMessages(activeOrderId);
    })();
    const timer = window.setInterval(() => {
      if (!cancelled) void loadMessages(activeOrderId);
    }, MESSAGE_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [open, activeOrderId, loadMessages]);

  /* Keep the newest bubble in view — chat reads bottom-up. */
  useEffect(() => {
    const node = feedRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, activeOrderId]);

  function openThread(orderId: string) {
    setActiveOrderId(orderId);
    setMessages(null);
    setDraft("");
    setThreads((current) =>
      current ? current.map((item) => (item.orderId === orderId ? { ...item, unread: 0 } : item)) : current
    );
    void apiPost("/api/messages/read", { orderId }, true)
      .then(() => loadThreads())
      .catch(() => null);
  }

  async function send() {
    const body = draft.trim();
    if (!body || !activeOrderId || sending) return;
    setSending(true);
    try {
      const result = await apiPost<{ message: ChatMessage }>(
        "/api/messages",
        { orderId: activeOrderId, body },
        true
      );
      setMessages((current) => [...(current ?? []), result.message]);
      setDraft("");
    } catch (thrown) {
      toast.error(thrown instanceof ApiError ? thrown.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  const active = threads?.find((item) => item.orderId === activeOrderId) ?? null;
  const list = threads ?? [];

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setActiveOrderId(null);
      }}
    >
      <SheetTrigger
        render={
          <button
            type="button"
            aria-label={unread > 0 ? `Messages, ${unread} unread` : "Messages"}
            className={cn(
              "relative grid size-9 place-items-center rounded-full text-nav-label transition-colors hover:bg-white/10 hover:text-nav-label-active",
              className
            )}
          >
            <MessageSquare className="size-4.5" aria-hidden />
            {unread > 0 ? (
              <span className="absolute -top-0.5 -right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-amber px-1 text-[10px] font-bold leading-none text-[#1a1204] tabular-nums">
                {unread > 9 ? "9+" : unread}
              </span>
            ) : null}
          </button>
        }
      />

      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-md">
        {activeOrderId ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex items-center gap-2 border-b border-border/70 py-2.5 pr-12 pl-2">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Back to conversations"
                onClick={() => {
                  setActiveOrderId(null);
                  setMessages(null);
                }}
              >
                <ArrowLeft className="size-4" aria-hidden />
              </Button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {active?.counterpartyName ?? "Conversation"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {active?.listingTitle || "Order conversation"}
                </p>
              </div>
              {active ? <OrderStatusBadge status={active.orderStatus} className="ml-auto shrink-0" /> : null}
            </div>

            <div ref={feedRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages === null ? (
                <div className="flex justify-center py-8">
                  <Spinner className="size-5 text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <p className="rounded-xl bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
                  No messages yet. Say hello — the other side is notified instantly.
                </p>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn("flex", message.fromMe ? "justify-end" : "justify-start")}
                  >
                    <div className="max-w-[85%] space-y-1">
                      <p
                        className={cn(
                          "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words",
                          message.fromMe
                            ? "rounded-br-sm bg-emerald text-on-emerald"
                            : "rounded-bl-sm bg-muted text-foreground"
                        )}
                      >
                        {message.body}
                      </p>
                      <p
                        className={cn(
                          "text-[11px] text-muted-foreground",
                          message.fromMe ? "text-right" : "text-left"
                        )}
                      >
                        {relativeTime(message.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send();
              }}
              className="flex items-center gap-2 border-t border-border/70 px-3 py-3"
            >
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={1000}
                placeholder="Write a message…"
                aria-label="Write a message"
                className="h-10 min-w-0 flex-1 rounded-full bg-muted px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-emerald/40"
              />
              <Button
                type="submit"
                size="icon"
                disabled={sending || draft.trim().length === 0}
                aria-label="Send message"
                className="size-10 shrink-0 rounded-full"
              >
                {sending ? <Spinner className="size-4" /> : <Send className="size-4" aria-hidden />}
              </Button>
            </form>
          </div>
        ) : (
          <>
            <SheetHeader className="border-b border-border/70 pr-12">
              <SheetTitle className="font-heading text-lg font-semibold">Messages</SheetTitle>
              <SheetDescription>
                Talk to the other side of any order you are part of. Everything stays attached to the
                order so nothing gets lost.
              </SheetDescription>
            </SheetHeader>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {threads === null ? (
                <div className="space-y-3 p-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="bc-shimmer size-11 shrink-0 rounded-lg bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="bc-shimmer h-3.5 w-1/3 rounded-full bg-muted" />
                        <div className="bc-shimmer h-3 w-2/3 rounded-full bg-muted" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : list.length === 0 ? (
                <div className="grid place-items-center gap-3 px-6 py-16 text-center">
                  <span className="grid size-12 place-items-center rounded-full bg-emerald-tint text-emerald">
                    <MessagesSquare className="size-5" aria-hidden />
                  </span>
                  <p className="text-sm font-semibold text-ink">No conversations yet</p>
                  <p className="max-w-xs text-xs text-muted-foreground">
                    A thread opens as soon as you place an order or receive one. Once it exists, you
                    can message the other side right here.
                  </p>
                  <Link
                    href="/orders"
                    onClick={() => setOpen(false)}
                    className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10")}
                  >
                    View my orders
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border/70">
                  {list.map((thread) => (
                    <li key={thread.orderId}>
                      <button
                        type="button"
                        onClick={() => openThread(thread.orderId)}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60"
                      >
                        <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <ListingImage src={thread.listingImage} alt={thread.listingTitle} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-ink">
                              {thread.counterpartyName}
                            </span>
                            <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">
                              {relativeTime(thread.lastAt)}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {thread.listingTitle || "Order"}
                          </span>
                          <span
                            className={cn(
                              "mt-1 block truncate text-sm",
                              thread.unread > 0 ? "font-medium text-ink" : "text-muted-foreground"
                            )}
                          >
                            {thread.lastMessage || "No messages yet — say hello."}
                          </span>
                        </span>
                        {thread.unread > 0 ? (
                          <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-emerald text-[10px] font-bold text-on-emerald tabular-nums">
                            {thread.unread > 9 ? "9+" : thread.unread}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
