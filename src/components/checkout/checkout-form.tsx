"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiFetch } from "@/lib/api";
import type { Order } from "@/lib/types";

/** Matches `validateOrder` in bechedaw-server/lib/validate.js. */
const ADDRESS_MIN = 10;
const NOTE_MAX = 500;

/**
 * The buyer's half of "place an order".
 *
 * The API, not this form, decides the price, the seller and the opening
 * status — this only sends the listing id plus the delivery details a human
 * typed. A stable `Idempotency-Key` means a retry after a dropped connection
 * returns the order that already exists instead of creating a second one.
 */
export function CheckoutForm({
  listingId,
  defaultAddress,
}: {
  listingId: string;
  defaultAddress: string;
}) {
  const router = useRouter();
  const [address, setAddress] = useState(defaultAddress);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [idempotencyKey] = useState(() => newKey());

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const shippingAddress = address.trim();
    if (shippingAddress.length < ADDRESS_MIN) {
      setError(`Please give a delivery address of at least ${ADDRESS_MIN} characters.`);
      return;
    }

    setError("");
    setBusy(true);
    try {
      const result = await apiFetch<{ order: Order }>("/api/orders", {
        method: "POST",
        auth: true,
        headers: { "idempotency-key": idempotencyKey },
        body: { listingId, shippingAddress, note: note.trim() },
      });
      toast.success("Order placed. Choose how you would like to pay.");
      // Stay busy on purpose — the page is navigating away.
      router.push(`/checkout/${result.order.id}`);
    } catch (thrown) {
      const message = thrown instanceof ApiError ? thrown.message : "We could not place the order.";
      setError(message);
      toast.error(message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <div className="space-y-2">
        <Label htmlFor="shippingAddress">Delivery address</Label>
        <Textarea
          id="shippingAddress"
          rows={4}
          value={address}
          onChange={(event) => {
            setAddress(event.target.value);
            if (error) setError("");
          }}
          placeholder="House 12, Road 5, Dhanmondi, Dhaka 1205 — include a phone number"
          aria-invalid={error ? true : undefined}
        />
        <p className="text-xs text-muted-foreground">
          Shared with the seller once the order is placed so you can agree on handover or courier.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="note">Note for the seller (optional)</Label>
        <Textarea
          id="note"
          rows={3}
          maxLength={NOTE_MAX}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="I can collect this in the evening, or call me to arrange a courier."
        />
        <p className="text-right text-xs text-muted-foreground tabular-nums">
          {note.length}/{NOTE_MAX}
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl bg-status-failed/10 px-3 py-2 text-sm text-status-failed ring-1 ring-status-failed/20"
        >
          {error}
        </p>
      ) : null}

      <div className="space-y-3">
        <Button type="submit" size="lg" disabled={busy} className="h-11 w-full gap-2">
          {busy ? <Spinner /> : <ShoppingBag className="size-4" aria-hidden />}
          Place order
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          You choose a payment method on the next step — placing the order does not charge you.
        </p>
      </div>
    </form>
  );
}

/** A v4 UUID where available, with a timestamp fallback for older browsers. */
function newKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `order-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
