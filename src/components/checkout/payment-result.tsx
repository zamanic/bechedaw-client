"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, RotateCcw, ServerCrash } from "lucide-react";

import { Spinner } from "@/components/spinner";
import { ReceiptDownload } from "@/components/receipt-download";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiError, apiGet } from "@/lib/api";
import { checkoutVerify } from "@/lib/payment";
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

const VERIFY_TIMEOUT_MS = 20_000;

/**
 * In-flight deduplication map survives React StrictMode's simulated
 * unmount/remount cycle in development, so one redirect never triggers
 * duplicate verify calls — and the backend itself is idempotent anyway.
 */
const inFlight = new Map<string, Promise<{ result: VerifyResult | null; message: string }>>();

async function verifyPaymentFlow(
  sessionId: string,
  initialOrderId: string
): Promise<{ result: VerifyResult | null; message: string }> {
  const key = `${sessionId}::${initialOrderId}`;
  const existing = inFlight.get(key);
  if (existing) return existing;

  const run = (async () => {
    let orderId = initialOrderId;
    let sessionMessage = "";

    if (sessionId) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), VERIFY_TIMEOUT_MS);
      try {
        const verified = await checkoutVerify(sessionId, controller.signal);
        sessionMessage = verified.message || "";
        if (verified.orderId) orderId = verified.orderId;
      } catch (thrown) {
        sessionMessage =
          thrown instanceof DOMException && thrown.name === "AbortError"
            ? "Verification timed out. Please check again."
            : thrown instanceof Error
              ? thrown.message
              : "Could not verify the checkout session.";
      } finally {
        clearTimeout(timer);
      }
    }

    // Authoritative read of the database order/payment row whenever we know orderId.
    if (orderId) {
      try {
        const dbVerify = await apiGet<VerifyResult>(
          `/api/payments/verify?orderId=${encodeURIComponent(orderId)}`,
          true
        );
        return {
          result: dbVerify,
          message: dbVerify?.paid ? "" : sessionMessage || "Payment has not settled yet.",
        };
      } catch (thrown) {
        if (!sessionMessage) {
          sessionMessage =
            thrown instanceof ApiError ? thrown.message : "We could not confirm the payment just now.";
        }
      }
    }

    return { result: null, message: sessionMessage || "We could not confirm this payment session." };
  })();

  inFlight.set(key, run);
  try {
    return await run;
  } finally {
    setTimeout(() => inFlight.delete(key), 2_000);
  }
}

/**
 * Confirms a returned payment via POST /payments/checkout-verify and then
 * reads the truth from MongoDB. Query params never mark anything paid here.
 */
export function PaymentResult({ orderId = "", sessionId }: { orderId?: string; sessionId: string }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [resolvedOrderId, setResolvedOrderId] = useState(orderId);
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const runIdRef = useRef(0);

  const applyOutcome = useCallback(
    (outcome: { result: VerifyResult | null; message: string }) => {
      const res = outcome.result;
      if (res?.orderId) setResolvedOrderId(res.orderId);
      if (res?.paid) {
        setResult(res);
        setPhase("paid");
        setMessage("");
        router.refresh();
      } else if (res) {
        setResult(res);
        setPhase("pending");
        setMessage(outcome.message);
      } else {
        setResult(null);
        setPhase(outcome.message ? "error" : "pending");
        setMessage(outcome.message);
      }
    },
    [router]
  );

  useEffect(() => {
    let cancelled = false;
    const currentRun = ++runIdRef.current;

    void verifyPaymentFlow(sessionId, orderId).then((outcome) => {
      if (!cancelled && runIdRef.current === currentRun) applyOutcome(outcome);
    });

    return () => {
      cancelled = true;
    };
  }, [sessionId, orderId, attempt, applyOutcome]);

  const retry = () => {
    inFlight.clear();
    setPhase("checking");
    setAttempt((n) => n + 1);
  };

  if (phase === "checking") {
    return (
      <Shell tone="neutral" icon={<Spinner className="size-5" />} title="Confirming your payment…">
        We are verifying your checkout session with Stripe and checking the database. This takes a moment.
      </Shell>
    );
  }

  if (phase === "paid") {
    return (
      <Shell tone="paid" icon={<CheckCircle2 className="size-5" aria-hidden />} title="Your order is confirmed!">
        <p>
          {result ? `${formatBDT(result.amount)} paid` : "Your payment has been received"} — thank you
          for shopping on Bechedaw. The seller has been notified and can now ship your item.
        </p>
        <p className="mt-2 text-xs font-medium text-emerald">Status: Confirmed · Payment: Paid</p>
        {result?.transactionId ? (
          <p className="mt-2 font-mono text-xs break-all text-muted-foreground">
            Reference {result.transactionId}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          {resolvedOrderId ? (
            <>
              <Link
                href={`/orders/${resolvedOrderId}`}
                className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
              >
                View order &amp; receipt
              </Link>
              <ReceiptDownload orderId={resolvedOrderId} />
            </>
          ) : null}
          <Link href="/browse" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}>
            Keep browsing
          </Link>
        </div>
      </Shell>
    );
  }

  if (phase === "pending") {
    return (
      <Shell tone="pending" icon={<Clock className="size-5" aria-hidden />} title="Payment is still pending">
        <p>
          {message ||
            "Stripe has not confirmed this charge yet. If you completed the payment, give it a moment — most cards confirm within seconds."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" onClick={retry} className="h-11 gap-2">
            <RotateCcw className="size-4" aria-hidden />
            Check again
          </Button>
          {resolvedOrderId ? (
            <Link
              href={`/checkout/${resolvedOrderId}`}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
            >
              Open order payment
            </Link>
          ) : null}
          <Link
            href="/orders"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
          >
            My orders
          </Link>
        </div>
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
      <p className="mt-3 text-sm">
        Nothing is marked paid from this page alone — only a verified Stripe session recorded in the
        database updates an order.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button size="lg" onClick={retry} className="h-11 gap-2">
          <RotateCcw className="size-4" aria-hidden />
          Try again
        </Button>
        <Link
          href="/orders"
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
