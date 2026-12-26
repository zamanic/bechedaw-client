"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { ApiError, apiPost } from "@/lib/api";

/** Admin refund action for paid orders (`POST /api/orders/:id/refund`). */
export function AdminRefundButton({ orderId }: { orderId: string }) {
  const router = useRouter();

  async function refund(): Promise<boolean> {
    try {
      await apiPost(`/api/orders/${orderId}/refund`, {}, true);
      toast.success("Refund completed and both parties were notified.");
      router.refresh();
      return true;
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not process the refund.");
      return false;
    }
  }

  return (
    <ConfirmDialog
      triggerLabel="Refund"
      triggerVariant="outline"
      triggerClassName="h-9 rounded-lg px-3 text-xs"
      title="Refund this order?"
      description="The payment will be refunded through the gateway where supported, the order marked refunded and both buyer and seller notified."
      confirmLabel="Confirm refund"
      destructive
      onConfirm={refund}
    />
  );
}
