import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BarChart3, Package, PlusCircle, Store } from "lucide-react";

import {
  BreakdownBars,
  OrderStatusDonut,
  TrendArea,
} from "@/components/charts/overview-charts";
import { SellerTabView } from "@/components/dashboard/dashboard-tab-views";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { StatGrid, type StatItem } from "@/components/dashboard/stat-card";
import { StaggerGrid } from "@/components/dashboard/stagger-grid";
import { EmptyState } from "@/components/empty-state";
import { ListingStatusBadge, OrderStatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { requireApprovedSeller, requireUser } from "@/lib/guards";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  formatBDT,
  formatDate,
  orderCode,
  type Listing,
  type Order,
  type Paginated,
  type SellerAnalytics,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Seller dashboard",
  robots: { index: false, follow: false },
};

/**
 * Approved-seller overview. Pending and rejected applicants never reach this
 * page — `requireApprovedSeller` redirects them to their verification page —
 * and the Express API enforces the same rule on every number below.
 */
function SellerOverviewTab() {
  return (
    <Suspense fallback={<SellerOverviewSkeleton />}>
      <SellerOverview />
    </Suspense>
  );
}

async function SellerOverview() {
  await requireApprovedSeller();

  const [analytics, listings, sales] = await Promise.all([
    serverFetch<SellerAnalytics>("/api/analytics/seller?days=30", { auth: true }),
    serverFetch<Paginated<Listing>>("/api/listings/seller/me?pageSize=5", { auth: true }),
    serverFetch<Paginated<Order>>("/api/orders?scope=seller&pageSize=5", { auth: true }),
  ]);

  const totals = analytics?.totals;
  const kpis: StatItem[] = [
    {
      icon: "listings",
      label: "Listings",
      value: (totals?.listingsTotal ?? 0).toLocaleString("en-US"),
      hint: "Everything you have posted, deleted items included.",
      href: "/dashboard/seller/listings",
    },
    {
      icon: "trust",
      label: "Active",
      value: (totals?.listingsActive ?? 0).toLocaleString("en-US"),
      hint: "Approved and visible to buyers right now.",
    },
    {
      icon: "pending",
      label: "Awaiting review",
      value: (totals?.listingsPending ?? 0).toLocaleString("en-US"),
      hint: "An administrator checks every listing before it goes live.",
      tone: "amber",
    },
    {
      icon: "trust",
      label: "Sold",
      value: (totals?.listingsSold ?? 0).toLocaleString("en-US"),
      hint: "Listings marked sold after completed orders.",
      tone: "emerald",
    },
    {
      icon: "orders",
      label: "Orders received",
      value: (totals?.orders ?? 0).toLocaleString("en-US"),
      hint: "Buyers who committed to buy from you.",
      href: "/dashboard/seller/sales",
    },
    {
      icon: "pending",
      label: "Pending shipments",
      value: (totals?.pendingShipments ?? 0).toLocaleString("en-US"),
      hint: "Confirmed, paid orders waiting to be shipped.",
      tone: "amber",
      href: "/dashboard/seller/sales",
    },
    {
      icon: "revenue",
      label: "Sales revenue",
      value: formatBDT(totals?.revenue ?? 0),
      hint: "Paid orders only — nothing pending is counted.",
      tone: "amber",
    },
    {
      icon: "rating",
      label: "Average rating",
      value: (totals?.avgRating ?? 0).toFixed(1),
      hint: `Across ${(totals?.reviewCount ?? 0).toLocaleString("en-US")} review(s).`,
      tone: "violet",
    },
  ];

  const recentListings = listings?.data ?? [];
  const recentSales = sales?.data ?? [];

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        title="Your little corner of the marketplace."
        description="Views, orders and revenue from your Bechedaw shop, aggregated live in MongoDB."
        action={
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/seller/listings/create"
              className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
            >
              <PlusCircle className="size-4" aria-hidden />
              New listing
            </Link>
            <Link
              href="/dashboard/seller/sales"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
            >
              My sales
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
          description="The dashboard could not reach the Bechedaw analytics service. Your listings and sales are still safe — try reloading in a moment."
          actionLabel="Manage listings"
          actionHref="/dashboard/seller/listings"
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
            metric="Earned"
          />
          <OrderStatusDonut
            slices={analytics.ordersByStatus}
            title="Orders by status"
            description="Where every order you have received currently sits."
          />
        </StaggerGrid>
      ) : null}

      {analytics ? (
        <StaggerGrid className="grid gap-4 lg:grid-cols-2">
          <BreakdownBars
            slices={analytics.topListings.slice(0, 5).map((listing) => ({
              label: truncate(listing.title, 18),
              value: listing.views,
            }))}
            title="Most viewed listings"
            description="Where buyer attention is actually going."
            unit="view"
          />
          <BreakdownBars
            slices={analytics.topBuyers.slice(0, 5).map((buyer) => ({
              label: truncate(buyer.name, 14),
              value: buyer.spend,
            }))}
            title="Top buyers"
            description="Your best customers by amount spent."
            currency
          />
        </StaggerGrid>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="bc-h3 font-semibold text-ink">Recent listings</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Newest first — open My Listings to edit or withdraw one.
            </p>
          </div>
          <Link
            href="/dashboard/seller/listings"
            className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald hover:underline sm:flex"
          >
            View all
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        {recentListings.length === 0 ? (
          <EmptyState
            icon={Store}
            title="You have not listed anything yet"
            description="Create your first listing and it enters the moderation queue. Once an administrator approves it, buyers can see it."
            actionLabel="Create a listing"
            actionHref="/dashboard/seller/listings/create"
          />
        ) : (
          <ul className="space-y-3">
            {recentListings.map((listing) => (
              <li key={listing.id}>
                <Link
                  href={`/dashboard/seller/listings/${listing.id}/edit`}
                  className="bc-card-hover flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{listing.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {listing.categoryName} · {formatDate(listing.createdAt)} ·{" "}
                      {listing.views.toLocaleString("en-US")} views
                    </p>
                  </div>
                  <div className="flex items-center gap-3 sm:shrink-0">
                    <span className="font-heading font-semibold text-ink tabular-nums">
                      {formatBDT(listing.price)}
                    </span>
                    <ListingStatusBadge status={listing.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="bc-h3 font-semibold text-ink">Recent sales</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Ship a confirmed order, and the buyer marks it delivered.
            </p>
          </div>
          <Link
            href="/dashboard/seller/sales"
            className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald hover:underline sm:flex"
          >
            View all
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        {recentSales.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No sales yet"
            description="When a buyer orders one of your listings it appears here with its payment and delivery state."
            actionLabel="See your listings"
            actionHref="/dashboard/seller/listings"
          />
        ) : (
          <ul className="space-y-3">
            {recentSales.map((order) => (
              <li
                key={order.id}
                className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">{orderCode(order.id)}</p>
                  <p className="mt-1 truncate font-medium text-ink">
                    {order.listingSnapshot.title ?? "Listing removed"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(order.createdAt)} · {order.buyerName}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:shrink-0">
                  <span className="font-heading font-semibold text-ink tabular-nums">
                    {formatBDT(order.amount)}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl bg-secondary/50 p-6 ring-1 ring-foreground/10">
        <h2 className="bc-h3 font-semibold text-ink">Grow the storefront</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Three habits that move the two numbers above.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <NextStep
            href="/dashboard/seller/listings/create"
            icon={PlusCircle}
            title="Post something new"
            body="Fresh listings are featured on the home page while they are popular."
          />
          <NextStep
            href="/dashboard/seller/sales"
            icon={Package}
            title="Ship on time"
            body="A confirmed, paid order is yours to ship — the buyer then marks it delivered."
          />
          <NextStep
            href="/dashboard/profile"
            icon={Store}
            title="Polish your profile"
            body="Your business name and description appear on your public storefront."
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
  icon: typeof Store;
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

/** Chart axis labels have no room for a full title. */
function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

function SellerOverviewSkeleton() {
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
    </div>
  );
}

export default function SellerDashboardPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<SellerOverviewSkeleton />}>
      <SellerShell searchParams={searchParams} />
    </Suspense>
  );
}

async function SellerShell({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const user = await requireUser("/dashboard/seller");
  if (user.role === "admin") redirect("/dashboard/admin");
  if (user.role !== "seller") redirect("/dashboard/user");

  const params = await searchParams;
  const tab = firstParam(params.tab) || "overview";

  // Pending/rejected sellers render the awaiting-approval state — never mount
  // overview content that calls requireApprovedSeller (which would redirect).
  const overview =
    user.sellerStatus === "approved" ? <SellerOverviewTab /> : null;

  return (
    <SellerTabView
      tab={tab}
      params={params}
      overview={overview}
      sellerStatus={user.sellerStatus}
      userName={user.name}
    />
  );
}
