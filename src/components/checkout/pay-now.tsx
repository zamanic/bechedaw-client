"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { ApiError, apiPost } from "@/lib/api";

interface CheckoutResponse {
  provider: string;
  redirectUrl: string;
}

/**
 * Hands the buyer off to whichever gateway the server is configured for.
 *
 * The browser never learns an amount or a currency — it sends the order id and
 * follows the URL the API returned. Stripe, SSLCommerz and "not configured"
 * all arrive as the same shape, so this component never branches on provider.
 */
export function PayNow({ orderId, label }: { orderId: string; label: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const result = await apiPost<CheckoutResponse>("/api/payments/checkout", { orderId }, true);
      if (!result?.redirectUrl) {
        throw new ApiError("The gateway did not return a checkout link.", "UPSTREAM_ERROR", 502);
      }
      toast.success("Taking you to the secure payment page…");
      // Stay busy — the browser is leaving for the gateway.
      window.location.assign(result.redirectUrl);
    } catch (thrown) {
      const message =
        thrown instanceof ApiError
          ? thrown.message
          : "We could not start the payment. Please try again.";
      setError(message);
      toast.error(message);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button size="lg" onClick={pay} disabled={busy} className="h-11 w-full gap-2">
        {busy ? <Spinner /> : <CreditCard className="size-4" aria-hidden />}
        {busy ? "Opening the gateway…" : label}
      </Button>
      {error ? (
        <p
          role="alert"
          className="rounded-xl bg-status-failed/10 px-3 py-2 text-sm text-status-failed ring-1 ring-status-failed/20"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
