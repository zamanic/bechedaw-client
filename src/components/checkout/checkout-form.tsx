"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiFetch } from "@/lib/api";
import type { Order } from "@/lib/types";

const ADDRESS_MIN = 10;
const PHONE_PATTERN = /^01\d{9}$/;

/**
 * Live Step 1: Full name, Shipping address, Phone number → Continue to payment.
 * Creates the order on Express (server owns price) and advances to Step 2.
 */
export function CheckoutForm({
  listingId,
  defaultName = "",
  defaultAddress,
  defaultPhone = "",
}: {
  listingId: string;
  defaultName?: string;
  defaultAddress: string;
  defaultPhone?: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(defaultName);
  const [address, setAddress] = useState(defaultAddress);
  const [phone, setPhone] = useState(defaultPhone);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [idempotencyKey] = useState(() => newKey());

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanName = fullName.trim();
    const shippingAddress = address.trim();
    const cleanPhone = phone.replace(/[\s-]/g, "");

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (shippingAddress.length < ADDRESS_MIN) {
      setError(`Please give a delivery address of at least ${ADDRESS_MIN} characters (street, city and postal code).`);
      return;
    }
    if (!PHONE_PATTERN.test(cleanPhone)) {
      setError("Enter a valid 11-digit Bangladesh mobile number (01XXXXXXXXX).");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const result = await apiFetch<{ order: Order }>("/api/orders", {
        method: "POST",
        auth: true,
        headers: { "idempotency-key": idempotencyKey },
        body: {
          listingId,
          shippingAddress: `${shippingAddress} (${cleanName}, ${cleanPhone})`,
          note: `Phone: ${cleanPhone} · Recipient: ${cleanName}`,
        },
      });
      toast.success("Delivery details saved. Continue to secure payment.");
      router.push(`/checkout/${result.order.id}`);
    } catch (thrown) {
      const message = thrown instanceof ApiError ? thrown.message : "We could not place the order.";
      setError(message);
      toast.error(message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          value={fullName}
          autoComplete="name"
          onChange={(event) => {
            setFullName(event.target.value);
            if (error) setError("");
          }}
          placeholder="Ayesha Khan"
          className="h-11 rounded-xl"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="shippingAddress">Shipping address</Label>
        <Input
          id="shippingAddress"
          value={address}
          autoComplete="street-address"
          onChange={(event) => {
            setAddress(event.target.value);
            if (error) setError("");
          }}
          placeholder="Street address, city and postal code"
          className="h-11 rounded-xl"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone number</Label>
        <Input
          id="phone"
          type="tel"
          value={phone}
          autoComplete="tel"
          onChange={(event) => {
            setPhone(event.target.value);
            if (error) setError("");
          }}
          placeholder="01XXXXXXXXX"
          className="h-11 rounded-xl"
        />
      </div>

      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={busy}
        className="h-12 w-full gap-2 rounded-xl bg-emerald text-base font-semibold text-white hover:bg-emerald/90"
      >
        {busy ? <Spinner /> : <ArrowRight className="size-4" aria-hidden />}
        {busy ? "Saving..." : "Continue to payment"}
      </Button>
      <p className="text-center text-xs text-slate-500">
        Next you&apos;ll pay securely through Stripe Checkout. Placing the order does not charge you yet.
      </p>
    </form>
  );
}

function newKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `order-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
