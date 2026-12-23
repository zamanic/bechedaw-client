import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { ListingImage } from "@/components/listings/listing-image";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { formatBDT, formatDate, orderCode, type Order } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * One order row — used by the buyer's order list and the seller's sales and
 * purchases lists. Only the party label flips ("Seller" / "Buyer"); the layout,
 * the badges and the money formatting never do.
 */
export function OrderCard({
  order,
  href,
  partyLabel,
  partyName,
  className,
}: {
  order: Order;
  href: string;
  partyLabel: string;
  partyName: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "bc-card-hover flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10",
        className
      )}
    >
      <span className="hidden size-16 shrink-0 overflow-hidden rounded-xl bg-muted sm:block">
        <ListingImage
          src={order.listingSnapshot.image ?? ""}
          alt={order.listingSnapshot.title ?? "Ordered item"}
        />
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-mono text-xs text-muted-foreground">{orderCode(order.id)}</p>
        <p className="mt-1 truncate font-medium text-ink">
          {order.listingSnapshot.title ?? "Listing removed"}
        </p>
        <p className="mt-1 truncate text-xs text-muted-foreground">
          {partyLabel} {partyName || "—"} · {formatDate(order.createdAt)}
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="font-heading font-semibold text-ink tabular-nums">
          {formatBDT(order.amount)}
        </span>
        <span className="flex flex-wrap justify-end gap-1.5">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </span>
      </div>

      <ChevronRight className="hidden size-4 shrink-0 text-muted-foreground sm:block" aria-hidden />
    </Link>
  );
}
