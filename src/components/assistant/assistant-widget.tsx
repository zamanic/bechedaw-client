"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Sparkles, Tag, X } from "lucide-react";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { apiGet, apiPost } from "@/lib/api";
import { EASE_OUT, popoverVariants, pressable } from "@/lib/motion/variants";
import { CONDITION_LABEL, categoryTint, formatBDT, type Condition } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Challenge 1 — the grounded "Bechedaw Assistant".
 *
 * The widget owns no inventory knowledge of its own: every listing it shows was
 * returned by the server from a live Mongo query (BINV-010), so it can never
 * promise stock that does not exist. When no Gemini key is configured the
 * server reports `configured: false` and the launcher never renders — the
 * layout stays byte-identical with or without an API key.
 */

interface AssistantStatus {
  configured: boolean;
  model: string;
}

interface AssistantListing {
  id: string;
  title: string;
  price: number;
  condition: Condition;
  location: string;
  categoryName: string;
}

interface AssistantReply {
  reply: string;
  source: string;
  listings: AssistantListing[];
}

interface Turn {
  role: "user" | "assistant";
  content: string;
  listings?: AssistantListing[];
  /** "matched" | "trending" — only "trending" earns the fallback note. */
  source?: string;
  failed?: boolean;
}

const SUGGESTIONS = [
  "Find a laptop under 60,000",
  "How are payments protected?",
  "Show me featured furniture",
  "What does Bechedaw charge sellers?",
];

export function AssistantWidget() {
  const reduce = useReducedMotion();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* One cheap probe on mount decides whether the launcher exists at all. */
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const status = await apiGet<AssistantStatus>("/api/ai/status");
        if (!cancelled) setConfigured(Boolean(status?.configured));
      } catch {
        if (!cancelled) setConfigured(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* Keep the newest exchange in view without stealing the scroll mid-read. */
  useEffect(() => {
    const node = feedRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [turns, busy, open]);

  /* Escape closes the panel — a floating surface must always be dismissible. */
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = useCallback(
    async (raw: string) => {
      const question = raw.trim();
      if (!question || busy) return;

      /* The model receives only the turns that came *before* this question. */
      const history = turns.map((turn) => ({ role: turn.role, content: turn.content }));

      setTurns((prev) => [...prev, { role: "user", content: question }]);
      setDraft("");
      setBusy(true);

      try {
        const data = await apiPost<AssistantReply>("/api/ai/assistant", {
          message: question,
          history,
        });
        setTurns((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            listings: data.listings ?? [],
            source: data.source,
          },
        ]);
      } catch (thrown) {
        setTurns((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              thrown instanceof Error
                ? thrown.message
                : "The assistant is unavailable right now. Please try again.",
            failed: true,
          },
        ]);
      } finally {
        setBusy(false);
      }
    },
    [busy, turns]
  );

  /* While the probe is in flight we render nothing rather than flash a launcher. */
  if (configured !== true) return null;

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="assistant-panel"
            role="dialog"
            aria-label="Bechedaw Assistant"
            initial={reduce ? false : "hidden"}
            animate={reduce ? undefined : "show"}
            exit={reduce ? undefined : "exit"}
            variants={reduce ? undefined : popoverVariants}
            style={{ transformOrigin: "bottom right" }}
            className="fixed right-4 bottom-[5.5rem] z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-card shadow-2xl ring-1 ring-foreground/10 sm:right-6"
          >
            <header className="flex items-center gap-3 bg-cta px-4 py-3 text-cta-ink">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/12">
                <Sparkles className="size-4.5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm font-semibold">Bechedaw Assistant</p>
                <p className="truncate text-xs text-cta-ink-soft">
                  Answers grounded in live listings
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close the assistant"
                className="grid size-8 shrink-0 place-items-center rounded-full text-cta-ink-soft transition-colors hover:bg-white/10 hover:text-cta-ink"
              >
                <X className="size-4" aria-hidden />
              </button>
            </header>

            <div ref={feedRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {turns.length === 0 ? (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Ask about anything for sale on Bechedaw — a budget, a category, a city — or how
                    buying, paying and delivering works here. I only recommend listings that are
                    actually live.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void ask(suggestion)}
                        className="rounded-full bg-emerald-tint px-3 py-1.5 text-xs font-medium text-emerald transition-colors hover:bg-emerald/15"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {turns.map((turn, index) =>
                turn.role === "user" ? (
                  <div key={index} className="flex justify-end">
                    <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-emerald px-3.5 py-2.5 text-sm leading-relaxed text-on-emerald">
                      {turn.content}
                    </p>
                  </div>
                ) : (
                  <div key={index} className="space-y-3">
                    <div
                      className={cn(
                        "max-w-[92%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                        turn.failed
                          ? "bg-status-failed/10 text-status-failed"
                          : "bg-muted text-foreground"
                      )}
                    >
                      {turn.content}
                    </div>

                    {turn.source === "trending" ? (
                      <p className="text-xs text-amber-ink">
                        Nothing matched that exactly — here is what is popular right now.
                      </p>
                    ) : null}

                    {turn.listings && turn.listings.length > 0 ? (
                      <ul className="space-y-2">
                        {turn.listings.map((listing) => (
                          <li key={listing.id}>
                            <Link
                              href={`/listings/${listing.id}`}
                              className="flex items-center gap-3 rounded-xl bg-card p-2.5 ring-1 ring-foreground/10 transition-colors hover:bg-muted/60"
                            >
                              <span
                                className={cn(
                                  "grid size-9 shrink-0 place-items-center rounded-lg",
                                  categoryTint(listing.categoryName)
                                )}
                              >
                                <Tag className="size-4" aria-hidden />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-ink">
                                  {listing.title}
                                </span>
                                <span className="block truncate text-xs text-muted-foreground">
                                  {[listing.categoryName, CONDITION_LABEL[listing.condition], listing.location]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </span>
                              </span>
                              <span className="tnum shrink-0 text-sm font-semibold text-ink">
                                {formatBDT(listing.price)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                )
              )}

              {busy ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Spinner className="size-4" />
                  Searching live listings…
                </div>
              ) : null}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void ask(draft);
              }}
              className="flex items-center gap-2 border-t border-border/70 bg-card px-3 py-3"
            >
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={500}
                placeholder="Ask the assistant…"
                aria-label="Ask the Bechedaw Assistant"
                className="h-10 min-w-0 flex-1 rounded-full bg-muted px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-emerald/40"
              />
              <Button
                type="submit"
                size="icon"
                disabled={busy || draft.trim().length < 2}
                aria-label="Send"
                className="size-10 shrink-0 rounded-full"
              >
                {busy ? <Spinner className="size-4" /> : <ArrowUp className="size-4" aria-hidden />}
              </Button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
        aria-expanded={open}
        aria-label={open ? "Close the Bechedaw Assistant" : "Open the Bechedaw Assistant"}
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={reduce ? undefined : pressable.whileTap}
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className="fixed right-4 bottom-5 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-emerald px-4 text-sm font-semibold text-on-emerald shadow-lg shadow-emerald/25 transition-colors hover:bg-emerald-bright sm:right-6 sm:bottom-6"
      >
        <Sparkles className="size-4.5" aria-hidden />
        <span className={cn(open ? "inline" : "hidden sm:inline")}>Ask Bechedaw</span>
      </motion.button>
    </>
  );
}
