import { getClientJwtToken } from "@/lib/auth-client";

/**
 * Payment API helpers (Helper Instructions — Stripe Checkout).
 * Base URL from NEXT_PUBLIC_SERVER_URL (falling back to NEXT_PUBLIC_API_URL).
 */
const BASE_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

export interface CheckoutVerifyResult {
  success: boolean;
  message: string;
  alreadyVerified?: boolean;
  pending?: boolean;
  orderId?: string;
  paymentStatus?: string;
  status?: string;
  payment_status?: string;
  amount?: number;
  transactionId?: string | null;
}

/**
 * Ask the Express server to verify a Stripe Checkout Session.
 * Authenticated with the logged-in user's JWT — the server checks
 * `metadata.userId` against the caller before touching any record.
 */
export const checkoutVerify = async (
  sessionId: string,
  signal?: AbortSignal
): Promise<CheckoutVerifyResult> => {
  const token = await getClientJwtToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/payments/checkout-verify`, {
    method: "POST",
    headers,
    body: JSON.stringify({ sessionId }),
    signal,
  });

  const data = (await response.json().catch(() => null)) as CheckoutVerifyResult | null;
  if (!response.ok) {
    return {
      success: false,
      message: data?.message || "Payment verification could not be completed. Please retry.",
    };
  }
  return data ?? { success: false, message: "Empty response from payment verification." };
};
