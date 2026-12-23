"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, RotateCcw, ServerCrash } from "lucide-react";

import { Spinner } from "@/components/spinner";
import { ReceiptDownload } from "@/components/receipt-download";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiError, apiGet, apiPost } from "@/lib/api";
import { formatBDT } from "@/lib/types";
import { cn } from "@/lib/utils";

interface VerifyResult {
  orderId: string;
  status: string;
  paymentStatus: string;
  paid: boolean;
  method: string;
  transactionId: string | null;
  amount: number;
}

type Phase = "checking" | "paid" | "pending" | "error";

/**
 * Confirms a returned payment and reports the truth from the database.
 *
 * Gateways redirect back with query parameters that a browser can forge, so
 * nothing here is trusted: Stripe's session is re-verified server-side, and the
 * final word comes from `GET /api/payments/verify`, which reads the order and
 * the payment row. A redirect landing is never what marks an order paid.
 */
export function PaymentResult({ orderId, sessionId }: { orderId: string; sessionId: string }) {
  const [phase, setPhase] = useState<Phase>("checking");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [message, setMessage] = useState("");

  const check = useCallback(async () => {
    setPhase("checking");
    try {
      const verify = await apiGet<VerifyResult>(
        `/api/payments/verify?orderId=${encodeURIComponent(orderId)}`,
        true
      );
      setResult(verify);
      setPhase(verify?.paid ? "paid" : "pending");
      setMessage("");
    } catch (thrown) {
      setMessage(
        thrown instanceof ApiError ? thrown.message : "We could not confirm the payment just now."
      );
      setPhase("error");
    }
  }, [orderId]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      if (sessionId) {
        // A webhook cannot reach localhost, so the browser asks the server to
        // verify the Stripe session. The read below is the authoritative one.
        await apiPost("/api/payments/stripe/confirm", { sessionId }, true).catch(() => null);
      }
      if (!cancelled) await check();
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId, check]);

  if (phase === "checking") {
    return (
      <Shell tone="neutral" icon={<Spinner className="size-5" />} title="Confirming your payment…">
        We are asking the payment gateway whether the charge went through. This takes a moment.
      </Shell>
    );
  }

  if (phase === "paid") {
    return (
      <Shell
        tone="paid"
        icon={<CheckCircle2 className="size-5" aria-hidden />}
        title="Payment received"
      >
        <p>
          {result ? `${formatBDT(result.amount)} paid` : "Your payment"} — the seller has been
          notified and can now ship your order.
        </p>
        {result?.transactionId ? (
          <p className="mt-3 font-mono text-xs break-all text-muted-foreground">
            Reference {result.transactionId}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/dashboard/user/orders/${orderId}`}
            className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
          >
            View the order
          </Link>
          <ReceiptDownload orderId={orderId} />
          <Link href="/listings" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}>
            Keep browsing
          </Link>
        </div>
      </Shell>
    );
  }

  if (phase === "pending") {
    return (
      <Shell
        tone="pending"
        icon={<Clock className="size-5" aria-hidden />}
        title="Payment is still pending"
      >
        <p>
          The gateway has not settled this charge yet. If you completed the payment, give it a
          moment — most methods confirm within a few seconds.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" onClick={check} className="h-11 gap-2">
            <RotateCcw className="size-4" aria-hidden />
            Check again
          </Button>
          <Link
            href={`/dashboard/user/orders/${orderId}`}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
          >
            View the order
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          You can always pay again from the order page if you abandoned the gateway.
        </p>
      </Shell>
    );
  }

  return (
    <Shell
      tone="error"
      icon={<ServerCrash className="size-5" aria-hidden />}
      title="We could not confirm the payment"
    >
      <p>{message || "The payment service did not respond just now."}</p>
      <p className="mt-3">
        No order status changes are made from this page, so nothing was marked paid by mistake —
        open your orders to check the true state.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button size="lg" onClick={check} className="h-11 gap-2">
          <RotateCcw className="size-4" aria-hidden />
          Try again
        </Button>
        <Link
          href="/dashboard/user/orders"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
        >
          My orders
        </Link>
      </div>
    </Shell>
  );
}

const TONE = {
  neutral: "bg-card text-emerald ring-foreground/10",
  paid: "bg-emerald-tint text-emerald ring-emerald/25",
  pending: "bg-amber-tint text-amber-ink ring-amber/30",
  error: "bg-status-failed/10 text-status-failed ring-status-failed/20",
} as const;

function Shell({
  tone,
  icon,
  title,
  children,
}: {
  tone: keyof typeof TONE;
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <span className={cn("grid size-11 place-items-center rounded-2xl ring-1", TONE[tone])}>
          {icon}
        </span>
        <h1 className="bc-h2 mt-5 font-bold text-ink">{title}</h1>
        <div className="bc-body mt-3 text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
