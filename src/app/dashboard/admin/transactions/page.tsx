import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CreditCard } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/guards";
import { pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_CLASS,
  PAYMENT_STATUS_LABEL,
  formatBDT,
  formatDateTime,
  orderCode,
  type Paginated,
  type PaymentRecord,
  type PaymentStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Transactions",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 10;

export default function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<TransactionsSkeleton />}>
      <TransactionsList searchParams={searchParams} />
    </Suspense>
  );
}

async function TransactionsList({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin();

  const params = await searchParams;
  const page = pageParam(params.page);

  // Admins are unscoped here — a seller sees only their own receipts, a buyer
  // only theirs, and this list is the whole ledger.
  const result = await serverFetch<Paginated<PaymentRecord>>(
    `/api/payments/history?${queryString({ page, pageSize: PAGE_SIZE })}`,
    { auth: true }
  );

  const payments = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const basePath = "/dashboard/admin/transactions";

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Transactions."
        description="Every gateway record on the platform. These rows are written by the payment webhook, never by the browser — so a paid figure here always matches a paid order."
        action={
          <Link
            href="/dashboard/admin/orders"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline"
          >
            See the order ledger
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        }
      />

      {!result ? (
        <EmptyState
          icon={CreditCard}
          title="We could not load the transactions"
          description="The payment service did not respond just now. The ledger is safe — reload the page to try again."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No transactions yet"
          description="The first completed checkout writes its record here, alongside the order it settles."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : (
        <ul className="space-y-3">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-emerald">
                    #{orderCode(payment.orderId)}
                  </span>
                  <Badge className={cn("rounded-full border-0 ring-1 ring-inset", paymentClass(payment.status))}>
                    {paymentLabel(payment.status)}
                  </Badge>
                  <span className="text-xs font-medium text-muted-foreground capitalize">
                    {payment.method || "unknown method"}
                  </span>
                </div>
                <p className="mt-1.5 truncate font-mono text-xs text-muted-foreground">
                  Txn: {payment.transactionId || "No transaction reference"} · Order:{" "}
                  {payment.orderId}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Buyer: {payment.buyerName || "—"} · Seller: {payment.sellerName || "—"} ·{" "}
                  <Link href={`/orders/${payment.orderId}`} className="font-semibold text-emerald hover:underline">
                    View order
                  </Link>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {payment.paidAt
                    ? `Settled ${formatDateTime(payment.paidAt)}`
                    : `Created ${formatDateTime(payment.createdAt)}`}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <span className="font-heading font-semibold text-ink tabular-nums">
                  {formatBDT(payment.amount)}
                </span>
                <span className="text-xs text-muted-foreground">{payment.currency || "BDT"}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pagination ? (
        <DashboardPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          basePath={basePath}
          label="Transaction pages"
        />
      ) : null}
    </div>
  );
}

/** The gateway writes any string here, so unknown values fall back to neutral. */
function paymentClass(status: string): string {
  return (PAYMENT_STATUSES as readonly string[]).includes(status)
    ? PAYMENT_STATUS_CLASS[status as PaymentStatus]
    : "bg-muted text-muted-foreground ring-foreground/15";
}

function paymentLabel(status: string): string {
  return (PAYMENT_STATUSES as readonly string[]).includes(status)
    ? PAYMENT_STATUS_LABEL[status as PaymentStatus]
    : status || "Unknown";
}

function TransactionsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-56 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="bc-shimmer h-24 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
