import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BarChart3,
  ListChecks,
  ShieldCheck,
  Tags,
  Users,
} from "lucide-react";

import {
  BreakdownBars,
  OrderStatusDonut,
  TrendArea,
} from "@/components/charts/overview-charts";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { StatGrid, type StatItem } from "@/components/dashboard/stat-card";
import { StaggerGrid } from "@/components/dashboard/stagger-grid";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import { formatBDT, formatDate, type AdminAnalytics } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin control room",
  robots: { index: false, follow: false },
};

/**
 * The control room. Every figure here comes from one MongoDB `$facet`
 * aggregation (`GET /api/analytics/admin`), so the counts the moderation
 * queues show and the counts here can never disagree.
 */
export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminOverviewSkeleton />}>
      <AdminOverview />
    </Suspense>
  );
}

async function AdminOverview() {
  const admin = await requireAdmin();
  const analytics = await serverFetch<AdminAnalytics>("/api/analytics/admin?days=30", {
    auth: true,
  });

  const totals = analytics?.totals;
  const kpis: StatItem[] = [
    {
      icon: "users",
      label: "Members",
      value: (totals?.users ?? 0).toLocaleString("en-US"),
      hint: "Everyone with a Bechedaw account.",
      href: "/dashboard/admin/users",
    },
    {
      icon: "sellers",
      label: "Approved sellers",
      value: (totals?.sellersApproved ?? 0).toLocaleString("en-US"),
      hint: `${totals?.sellersPending ?? 0} application(s) awaiting review.`,
      href: "/dashboard/admin/sellers",
    },
    {
      icon: "moderation",
      label: "Pending listings",
      value: (totals?.listingsPending ?? 0).toLocaleString("en-US"),
      hint: "Nothing reaches buyers until you approve it.",
      tone: "amber",
      href: "/dashboard/admin/listings",
    },
    {
      icon: "orders",
      label: "Orders",
      value: (totals?.orders ?? 0).toLocaleString("en-US"),
      hint: `${totals?.paidOrders ?? 0} paid so far.`,
      href: "/dashboard/admin/orders",
    },
    {
      icon: "revenue",
      label: "Gross revenue",
      value: formatBDT(totals?.revenue ?? 0),
      hint: `Average order ${formatBDT(totals?.avgOrderValue ?? 0)}.`,
      tone: "amber",
      href: "/dashboard/admin/transactions",
    },
    {
      icon: "listings",
      label: "Active listings",
      value: (totals?.listingsActive ?? 0).toLocaleString("en-US"),
      hint: `Out of ${(totals?.listingsTotal ?? 0).toLocaleString("en-US")} ever posted.`,
    },
    {
      icon: "rating",
      label: "Average rating",
      value: (totals?.avgRating ?? 0).toFixed(1),
      hint: `Across ${(totals?.reviewCount ?? 0).toLocaleString("en-US")} review(s).`,
      tone: "violet",
      href: "/dashboard/admin/reviews",
    },
    {
      icon: "banned",
      label: "Banned accounts",
      value: (totals?.bannedUsers ?? 0).toLocaleString("en-US"),
      hint: "Blocked from buying, selling and reviewing.",
      tone: "violet",
      href: "/dashboard/admin/users",
    },
  ];

  const topSellers = analytics?.topSellers ?? [];
  const topViewed = analytics?.topViewed ?? [];
  const categoryBreakdown = analytics?.categoryBreakdown ?? [];

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Admin control room"
        title={`Platform health, ${admin.name.split(" ")[0] || "administrator"}.`}
        description={
          analytics
            ? `Aggregated ${formatDate(analytics.generatedAt)} over the last 30 days. Moderation queues, revenue and member counts all come from the same pipeline.`
            : "Moderation queues, revenue and member counts, aggregated in MongoDB."
        }
        action={
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/admin/listings"
              className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
            >
              <ListChecks className="size-4" aria-hidden />
              Moderation queue
            </Link>
            <Link
              href="/dashboard/admin/sellers"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
            >
              Seller applications
            </Link>
          </div>
        }
      />

      {analytics ? (
        <StatGrid items={kpis} />
      ) : (
        <EmptyState
          icon={BarChart3}
          title="Analytics are unavailable right now"
          description="The control room could not reach the Bechedaw analytics service. The moderation queues still work — try reloading in a moment."
          actionLabel="Open moderation queue"
          actionHref="/dashboard/admin/listings"
        />
      )}

      {analytics ? (
        <StaggerGrid className="grid gap-4 lg:grid-cols-2">
          <TrendArea
            points={analytics.revenueTrend.map((point) => ({
              label: shortDay(point.date),
              value: point.revenue,
            }))}
            title="Revenue trend"
            description="Paid orders over the last 30 days."
            currency
            metric="Revenue"
          />
          <OrderStatusDonut
            slices={analytics.ordersByStatus}
            title="Orders by status"
            description="Every order on the platform, by where it sits."
          />
        </StaggerGrid>
      ) : null}

      {analytics ? (
        <StaggerGrid className="grid gap-4 lg:grid-cols-2">
          <BreakdownBars
            slices={categoryBreakdown.slice(0, 5).map((row) => ({
              label: row.category,
              value: row.listings,
            }))}
            title="Listings by category"
            description="Where the supply is concentrated."
            unit="listing"
          />
          <BreakdownBars
            slices={topSellers.slice(0, 5).map((seller) => ({
              label: truncate(seller.name, 14),
              value: seller.revenue,
            }))}
            title="Top sellers by revenue"
            description="Sellers moving the most paid value."
            currency
          />
        </StaggerGrid>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="bc-h3 font-semibold text-ink">Most viewed listings</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Where buyer attention is going — useful before you feature something.
            </p>
          </div>
          <Link
            href="/dashboard/admin/listings"
            className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald hover:underline sm:flex"
          >
            Manage listings
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        {topViewed.length === 0 ? (
          <EmptyState
            icon={ListChecks}
            title="Nothing to moderate yet"
            description="When sellers post listings they queue up here for approval."
            actionLabel="Open the queue"
            actionHref="/dashboard/admin/listings"
          />
        ) : (
          <ul className="space-y-3">
            {topViewed.slice(0, 6).map((listing) => (
              <li
                key={listing.id}
                className="flex flex-col gap-2 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <Link
                    href={`/listings/${listing.id}`}
                    className="truncate font-medium text-ink hover:text-emerald hover:underline"
                  >
                    {listing.title}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {listing.categoryName} · {listing.views.toLocaleString("en-US")} views
                  </p>
                </div>
                <span className="font-heading font-semibold text-ink tabular-nums sm:shrink-0">
                  {formatBDT(listing.price)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl bg-secondary/50 p-6 ring-1 ring-foreground/10">
        <h2 className="bc-h3 font-semibold text-ink">Jump to a queue</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The five places an administrator spends the most time.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <QuickLink href="/dashboard/admin/listings" icon={ListChecks} label="Listings" />
          <QuickLink href="/dashboard/admin/sellers" icon={ShieldCheck} label="Sellers" />
          <QuickLink href="/dashboard/admin/users" icon={Users} label="Users" />
          <QuickLink href="/dashboard/admin/categories" icon={Tags} label="Categories" />
          <QuickLink href="/dashboard/admin/orders" icon={BarChart3} label="Orders" />
        </div>
      </section>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof Users;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="bc-card-hover flex items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-tint text-emerald">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="font-medium text-ink">{label}</span>
    </Link>
  );
}

/** `2026-12-01` → `1 Dec`, so a 30-point axis stays readable. */
function shortDay(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Chart axis labels have no room for a full title. */
function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

function AdminOverviewSkeleton() {
  return (
    <div className="space-y-8">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-72 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-xl rounded-full bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="bc-shimmer h-36 rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
