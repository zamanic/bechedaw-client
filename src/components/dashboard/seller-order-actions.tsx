"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Truck, PackageCheck } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { ApiError, apiPatch } from "@/lib/api";

/**
 * The two lifecycle moves a seller owns: ship a confirmed, paid order, and
 * confirm delivery once it is on its way (either party may — whoever is holding
 * the goods knows). The page decides which buttons to offer from
 * `order.status` / `order.paymentStatus`; the API re-checks the same rules.
 */
export function SellerOrderActions({
  orderId,
  canShip,
  canDeliver,
}: {
  orderId: string;
  canShip: boolean;
  canDeliver: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<"ship" | "deliver" | null>(null);

  async function ship() {
    setBusy("ship");
    try {
      await apiPatch(`/api/orders/${orderId}/ship`, {}, true);
      toast.success("Marked as shipped. The buyer has been notified.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not ship this order.");
    } finally {
      setBusy(null);
    }
  }

  async function deliver() {
    setBusy("deliver");
    try {
      await apiPatch(`/api/orders/${orderId}/deliver`, {}, true);
      toast.success("Delivery confirmed.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not confirm delivery.");
    } finally {
      setBusy(null);
    }
  }

  if (!canShip && !canDeliver) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canShip ? (
        <Button size="lg" onClick={ship} disabled={busy !== null} className="h-10 gap-2">
          {busy === "ship" ? <Spinner /> : <Truck aria-hidden />}
          Mark shipped
        </Button>
      ) : null}

      {canDeliver ? (
        <Button
          size="lg"
          variant="outline"
          onClick={deliver}
          disabled={busy !== null}
          className="h-10 gap-2"
        >
          {busy === "deliver" ? <Spinner /> : <PackageCheck aria-hidden />}
          Confirm delivery
        </Button>
      ) : null}
    </div>
  );
}
