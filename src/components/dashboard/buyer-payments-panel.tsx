import Link from "next/link";
import { CreditCard } from "lucide-react";

import { ReceiptDownload } from "@/components/receipt-download";
import { Badge } from "@/components/ui/badge";
import { serverFetch } from "@/lib/server-api";
import { formatBDT, formatDateTime, orderCode, type Paginated, type PaymentRecord } from "@/lib/types";

/** Buyer dashboard payment history (`GET /api/payments/history`, buyer-scoped). */
export async function BuyerPaymentsPanel() {
  const result = await serverFetch<Paginated<PaymentRecord>>(
    "/api/payments/history?pageSize=30",
    { auth: true }
  );
  const payments = result?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl font-semibold text-slate-900">Payment history</h2>
        <p className="mt-1 text-sm text-slate-500">
          Every payment transaction linked to your account, newest first. Receipts are available for paid orders.
        </p>
      </div>

      {payments.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-200/70">
          <CreditCard className="mx-auto size-6 text-slate-400" aria-hidden />
          <p className="mt-3 text-sm text-slate-600">No payment transactions yet.</p>
          <Link href="/browse" className="mt-2 inline-block text-sm font-semibold text-emerald hover:underline">
            Browse listings
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200/70 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-emerald">
                    #{orderCode(payment.orderId)}
                  </span>
                  <Badge className="rounded-full bg-emerald-tint text-emerald capitalize">
                    {payment.status}
                  </Badge>
                  <span className="text-xs capitalize text-muted-foreground">
                    {payment.method || "payment"}
                  </span>
                </div>
                <p className="truncate font-mono text-xs text-slate-600">
                  Txn: {payment.transactionId || payment.id}
                </p>
                <p className="text-xs text-slate-500">
                  {formatDateTime(payment.paidAt ?? payment.createdAt)} ·{" "}
                  <Link href={`/orders/${payment.orderId}`} className="font-semibold text-emerald hover:underline">
                    View order
                  </Link>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
                <p className="font-heading font-semibold text-ink tabular-nums">
                  {formatBDT(payment.amount)}
                </p>
                {payment.status === "paid" ? (
                  <ReceiptDownload orderId={payment.orderId} label="Receipt" />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
