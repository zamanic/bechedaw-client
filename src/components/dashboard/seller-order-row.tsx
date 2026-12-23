import Link from "next/link";
import { MapPin } from "lucide-react";

import { SellerOrderActions } from "@/components/dashboard/seller-order-actions";
import { ListingImage } from "@/components/listings/listing-image";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { formatBDT, formatDate, orderCode, type Order } from "@/lib/types";

/**
 * One sale, from the seller's side: the buyer instead of the seller, plus the
 * two actions a seller can take. The buyer's shipping address is shown because
 * that is what a seller ships to.
 */
export function SellerOrderRow({ order }: { order: Order }) {
  const canShip = order.paymentStatus === "paid" && order.status === "confirmed";
  const canDeliver = order.status === "shipped";

  return (
    <li className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Link
          href={order.listingId ? `/listings/${order.listingId}` : "/listings"}
          className="flex min-w-0 flex-1 items-center gap-4"
        >
          <span className="hidden size-16 shrink-0 overflow-hidden rounded-xl bg-muted sm:block">
            <ListingImage
              src={order.listingSnapshot.image ?? ""}
              alt={order.listingSnapshot.title ?? "Sold item"}
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-xs text-muted-foreground">
              {orderCode(order.id)}
            </span>
            <span className="mt-1 block truncate font-medium text-ink">
              {order.listingSnapshot.title ?? "Listing removed"}
            </span>
            <span className="mt-1 block truncate text-xs text-muted-foreground">
              Buyer {order.buyerName || "—"} · {formatDate(order.createdAt)}
            </span>
            <span className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span className="line-clamp-1">{order.shippingAddress}</span>
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <span className="font-heading font-semibold text-ink tabular-nums">
            {formatBDT(order.amount)}
          </span>
          <span className="flex flex-wrap gap-1.5">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </span>
          <SellerOrderActions orderId={order.id} canShip={canShip} canDeliver={canDeliver} />
        </div>
      </div>
    </li>
  );
}
