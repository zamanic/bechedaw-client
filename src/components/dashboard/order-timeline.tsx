import { Check, Clock, Package, Truck, XCircle } from "lucide-react";

import {
  formatDateTime,
  ORDER_STATUS_LABEL,
  ORDER_TRACKER_STEPS,
  type OrderStatus,
  type OrderTimelineEntry,
} from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The order tracker + history — one implementation, used by the buyer's order
 * detail, the seller's sale detail and the admin's order view.
 *
 * Both read the same `timeline` array the Express API appends to, so what a
 * buyer sees and what an administrator sees can never disagree.
 */

const STEP_ICON = {
  pending: Clock,
  confirmed: Check,
  shipped: Truck,
  delivered: Package,
} as const;

const TERMINAL: OrderStatus[] = ["cancelled", "refunded"];

function isTerminal(status: OrderStatus): boolean {
  return TERMINAL.includes(status);
}

/** Horizontal four-step progress. A cancelled/refunded order gets a banner instead. */
export function OrderTracker({ status }: { status: OrderStatus }) {
  if (isTerminal(status)) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-status-cancelled/8 p-4 ring-1 ring-status-cancelled/20">
        <XCircle className="size-5 shrink-0 text-status-cancelled" aria-hidden />
        <div>
          <p className="font-medium text-ink">
            This order was {ORDER_STATUS_LABEL[status].toLowerCase()}.
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {status === "cancelled"
              ? "It will not be shipped. Any payment made is released back by an administrator."
              : "The payment has been returned to the buyer."}
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = ORDER_TRACKER_STEPS.indexOf(status);

  return (
    <ol className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-0">
      {ORDER_TRACKER_STEPS.map((step, index) => {
        const Icon = STEP_ICON[step as keyof typeof STEP_ICON] ?? Clock;
        const done = index < currentIndex;
        const current = index === currentIndex;

        return (
          <li key={step} className="flex flex-1 items-start gap-3 sm:flex-col sm:items-stretch">
            <div className="flex items-center gap-2 sm:w-full">
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-full",
                  current
                    ? "bg-emerald text-on-emerald ring-4 ring-emerald/15"
                    : done
                      ? "bg-emerald-tint text-emerald"
                      : "bg-muted text-muted-foreground"
                )}
                aria-hidden
              >
                <Icon className="size-4" />
              </span>
              <span
                aria-hidden
                className={cn(
                  "hidden h-0.5 flex-1 rounded-full sm:block",
                  index === ORDER_TRACKER_STEPS.length - 1
                    ? "sm:hidden"
                    : done || current
                      ? "bg-emerald/40"
                      : "bg-border"
                )}
              />
            </div>
            <div className="min-w-0 sm:mt-2">
              <p className={cn("font-medium", current || done ? "text-ink" : "text-muted-foreground")}>
                {ORDER_STATUS_LABEL[step]}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** The audit trail: every status change the API recorded, newest last. */
export function OrderTimelineList({ entries }: { entries: OrderTimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No status changes have been recorded for this order yet.
      </p>
    );
  }

  return (
    <ol className="space-y-0">
      {entries.map((entry, index) => (
        <li key={`${entry.status}-${entry.at}-${index}`} className="flex gap-4">
          <div className="flex flex-col items-center">
            <span
              className="mt-1 size-2.5 shrink-0 rounded-full bg-emerald ring-4 ring-emerald/12"
              aria-hidden
            />
            {index < entries.length - 1 ? (
              <span aria-hidden className="w-px flex-1 bg-border" />
            ) : null}
          </div>
          <div className={cn("min-w-0 flex-1", index < entries.length - 1 && "pb-5")}>
            <p className="text-sm font-medium text-ink">
              {ORDER_STATUS_LABEL[entry.status] ?? entry.status}
            </p>
            {entry.note ? (
              <p className="mt-0.5 text-sm text-muted-foreground">{entry.note}</p>
            ) : null}
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {formatDateTime(entry.at)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
