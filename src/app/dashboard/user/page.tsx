import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Compass, Heart, Search, Store } from "lucide-react";

import { OrderStatusDonut, TrendArea } from "@/components/charts/overview-charts";
import { UserTabView } from "@/components/dashboard/dashboard-tab-views";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { StatGrid, type StatItem } from "@/components/dashboard/stat-card";
import { StaggerGrid } from "@/components/dashboard/stagger-grid";
import { EmptyState } from "@/components/empty-state";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  formatBDT,
  formatDate,
  orderCode,
  type Paginated,
  type Order,
  type UserAnalytics,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Buyer dashboard",
  robots: { index: false, follow: false },
};

/**
 * Buyer overview. Every number on this page is computed by a MongoDB
 * aggregation pipeline in the Express API (`GET /api/analytics/user`) — the
 * page never sums an array in the browser.
 */
function UserOverviewTab() {
  return (
    <Suspense fallback={<UserOverviewSkeleton />}>
      <UserOverview />
    </Suspense>
  );
}

async function UserOverview() {
  const user = await requireUser("/dashboard/user");

  const [analytics, orders] = await Promise.all([
    serverFetch<UserAnalytics>("/api/analytics/user?days=180", { auth: true }),
    serverFetch<Paginated<Order>>("/api/orders?scope=buyer&pageSize=5", { auth: true }),
  ]);

  const totals = analytics?.totals;
  const kpis: StatItem[] = [
    {
      icon: "orders",
      label: "Orders placed",
      value: (totals?.orders ?? 0).toLocaleString("en-US"),
      hint: "Everything you have bought on Bechedaw.",
      href: "/dashboard/user/orders",
    },
    {
      icon: "spend",
      label: "Total spent",
      value: formatBDT(totals?.totalSpend ?? 0),
      hint: "Paid orders only — unpaid baskets are not counted.",
      tone: "amber",
    },
    {
      icon: "reviews",
      label: "Reviews written",
      value: (totals?.reviewsWritten ?? 0).toLocaleString("en-US"),
      hint: "One review per delivered order.",
      tone: "sky",
      href: "/dashboard/user/reviews",
    },
    {
      icon: "wishlist",
      label: "Wishlist",
      value: (totals?.wishlistCount ?? 0).toLocaleString("en-US"),
      hint: "We flag a listing when its seller drops the price.",
      tone: "violet",
      href: "/dashboard/user?tab=wishlist",
    },
  ];

  const recentOrders = orders?.data ?? [];

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title={`Hello, ${user.name.split(" ")[0] || "friend"}.`}
        description="All your good finds, in one place."
        action={
          <Link href="/listings" className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}>
            <Search className="size-4" aria-hidden />
            Find something
          </Link>
        }
      />

      {analytics ? (
        <StatGrid items={kpis} />
      ) : (
        <EmptyState
          icon={Compass}
          title="Analytics are unavailable right now"
          description="The dashboard could not reach the Bechedaw analytics service. Your orders and saved items are still there — try reloading in a moment."
          actionLabel="Browse listings"
          actionHref="/listings"
        />
      )}

      {analytics ? (
        <StaggerGrid className="grid gap-4 lg:grid-cols-2">
          <TrendArea
            points={analytics.spendTrend.map((point) => ({
              label: shortDay(point.date),
              value: point.spend,
            }))}
            title="Spending trend"
            description="Paid orders over the last 30 days."
            currency
            metric="Spent"
          />
          <OrderStatusDonut
            slices={analytics.ordersByStatus}
            title="Orders by status"
            description="Where every order you have placed currently sits."
          />
        </StaggerGrid>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="bc-h3 font-semibold text-ink">Recent orders</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The five most recent — open My Orders for the full history.
            </p>
          </div>
          <Link
            href="/dashboard/user/orders"
            className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald hover:underline sm:flex"
          >
            View all
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No orders yet"
            description="When you buy something, it shows up here with its payment status and delivery timeline."
            actionLabel="Explore listings"
            actionHref="/listings"
          />
        ) : (
          <ul className="space-y-3">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/dashboard/user/orders/${order.id}`}
                  className="bc-card-hover flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-muted-foreground">
                      {orderCode(order.id)}
                    </p>
                    <p className="mt-1 truncate font-medium text-ink">
                      {order.listingSnapshot.title ?? "Listing removed"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(order.createdAt)} · {order.sellerName}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:shrink-0">
                    <span className="font-heading font-semibold text-ink tabular-nums">
                      {formatBDT(order.amount)}
                    </span>
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl bg-secondary/50 p-6 ring-1 ring-foreground/10">
        <h2 className="bc-h3 font-semibold text-ink">Keep going</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Three things most buyers do next.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <NextStep
            href="/dashboard/user/wishlist"
            icon={Heart}
            title="Review your wishlist"
            body="Saved items show a flag when the seller lowers the price."
          />
          <NextStep
            href="/dashboard/user/become-seller"
            icon={Store}
            title="Sell something"
            body="Declutter, and put the money toward the next purchase."
          />
          <NextStep
            href="/listings?sort=popular"
            icon={Search}
            title="See what is trending"
            body="The most viewed listings across Bangladesh right now."
          />
        </div>
      </section>
    </div>
  );
}

function NextStep({
  href,
  icon: Icon,
  title,
  body,
}: {
  href: string;
  icon: typeof Heart;
  title: string;
  body: string;
}) {
  return (
    <Link
      href={href}
      className="bc-card-hover flex h-full flex-col rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-emerald-tint text-emerald">
        <Icon className="size-4" aria-hidden />
      </span>
      <p className="mt-3 font-medium text-ink">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
    </Link>
  );
}

/** `2026-12-01` → `1 Dec`, so a 30-point axis stays readable. */
function shortDay(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function UserOverviewSkeleton() {
  return (
    <div className="space-y-8">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-72 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-xl rounded-full bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bc-shimmer h-36 rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}

export default function UserDashboardPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<UserOverviewSkeleton />}>
      <UserShell searchParams={searchParams} />
    </Suspense>
  );
}

async function UserShell({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const user = await requireUser("/dashboard/user");
  const params = await searchParams;
  const tab = firstParam(params.tab) || "overview";
  return <UserTabView tab={tab} params={params} overview={<UserOverviewTab />} userName={user.name} />;
}
