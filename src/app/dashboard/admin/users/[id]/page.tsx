import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, UserX } from "lucide-react";

import { UserActions } from "@/components/dashboard/user-manager";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/empty-state";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import { formatBDT, formatDate, orderCode, type Role } from "@/lib/types";

export const metadata: Metadata = {
  title: "User details",
  robots: { index: false, follow: false },
};

interface AdminUserDetail {
  user: {
    id: string;
    name: string;
    email: string;
    image: string;
    role: Role;
    sellerStatus: string | null;
    isBanned: boolean;
    phone: string;
    address: string;
    businessName: string;
    businessDescription: string;
    createdAt: string | null;
  };
  activity: {
    listings: number;
    purchases: number;
    sales: number;
    totalSpend: number;
    reviewsReceived: number;
  };
  orders?: {
    id: string;
    buyerId: string;
    sellerId: string;
    buyerName: string;
    sellerName: string;
    title: string;
    amount: number;
    status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
    paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
    createdAt: string | null;
  }[];
}

export default function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <UserDetailView params={params} />
    </Suspense>
  );
}

async function UserDetailView({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const result = await serverFetch<AdminUserDetail>(
    `/api/admin/users/${encodeURIComponent(id)}`,
    { auth: true }
  );

  if (!result?.user) {
    return (
      <EmptyState
        icon={UserX}
        title="User not found"
        description="That account may have been removed. Return to the directory to browse all members."
        actionLabel="Back to users"
        actionHref="/dashboard/admin/users"
      />
    );
  }

  const { user, activity } = result;
  const orders = result.orders ?? [];

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/admin/users"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-emerald"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to users
      </Link>

      <DashboardPageHeader
        title={`${user.name || "Account"} details.`}
        description={user.email}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="rounded-full bg-emerald-tint text-emerald capitalize">{user.role}</Badge>
            {user.sellerStatus ? (
              <Badge className="rounded-full bg-amber-tint text-amber-ink">{user.sellerStatus}</Badge>
            ) : null}
            {user.isBanned ? (
              <Badge className="rounded-full bg-red-100 text-red-700">Suspended</Badge>
            ) : null}
            <span className="text-xs text-muted-foreground">Joined {formatDate(user.createdAt)}</span>
          </div>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Phone</dt>
              <dd className="font-medium text-ink">{user.phone || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Address</dt>
              <dd className="font-medium text-ink">{user.address || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Business</dt>
              <dd className="font-medium text-ink">{user.businessName || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Total spend</dt>
              <dd className="font-medium text-ink">{formatBDT(activity.totalSpend)}</dd>
            </div>
            {user.businessDescription ? (
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Business description</dt>
                <dd className="text-ink">{user.businessDescription}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="space-y-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="text-sm font-semibold text-ink">Moderation & activity</h2>
          <p className="text-xs text-muted-foreground">
            {activity.purchases} purchases · {activity.sales} sales · {activity.listings} listings
          </p>
          <UserActions
            userId={user.id}
            name={user.name || user.email}
            role={user.role}
            isBanned={user.isBanned}
          />
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold text-ink">Orders involving this user</h2>
        {orders.length === 0 ? (
          <p className="rounded-2xl bg-card p-6 text-sm text-muted-foreground ring-1 ring-foreground/10">
            This user has no orders yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {orders.map((o) => (
              <li
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-emerald">#{orderCode(o.id)}</span>
                    <OrderStatusBadge status={o.status} />
                    <PaymentStatusBadge status={o.paymentStatus} />
                  </div>
                  <Link href={`/orders/${o.id}`} className="font-medium text-ink hover:underline">
                    {o.title || "Order"}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {o.buyerId === user.id ? "Buyer (purchase)" : "Seller (sale)"} · {formatDate(o.createdAt)}
                  </p>
                </div>
                <p className="font-heading font-semibold text-ink tabular-nums">{formatBDT(o.amount)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="bc-shimmer h-5 w-32 rounded-lg bg-muted" />
      <div className="bc-shimmer h-10 w-64 rounded-lg bg-muted" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="bc-shimmer h-48 rounded-2xl bg-muted lg:col-span-2" />
        <div className="bc-shimmer h-48 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
