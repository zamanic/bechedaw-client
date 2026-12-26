import type { ReactNode } from "react";
import Link from "next/link";
import { Clock, PlusCircle } from "lucide-react";

import AdminCategoriesPage from "@/app/dashboard/admin/categories/page";
import AdminListingsPage from "@/app/dashboard/admin/listings/page";
import AdminOrdersPage from "@/app/dashboard/admin/orders/page";
import AdminReviewsPage from "@/app/dashboard/admin/reviews/page";
import AdminSellersPage from "@/app/dashboard/admin/sellers/page";
import AdminTransactionsPage from "@/app/dashboard/admin/transactions/page";
import AdminUsersPage from "@/app/dashboard/admin/users/page";
import SellerListingsPage from "@/app/dashboard/seller/listings/page";
import CreateListingPage from "@/app/dashboard/seller/listings/create/page";
import EditListingPage from "@/app/dashboard/seller/listings/[id]/edit/page";
import SellerPurchasesPage from "@/app/dashboard/seller/purchases/page";
import SellerSalesPage from "@/app/dashboard/seller/sales/page";
import DashboardBecomeSellerPage from "@/app/dashboard/user/become-seller/page";
import BuyerOrdersPage from "@/app/dashboard/user/orders/page";
import BuyerReviewsPage from "@/app/dashboard/user/reviews/page";
import BuyerWishlistPage from "@/app/dashboard/user/wishlist/page";
import ProfilePage from "@/app/dashboard/profile/page";
import { AdminReportsPanel } from "@/components/dashboard/admin-reports";
import { BuyerPaymentsPanel } from "@/components/dashboard/buyer-payments-panel";
import { SellerEarningsPanel, SellerReviewsPanel } from "@/components/dashboard/seller-panels";
import { firstParam, type RawSearchParams } from "@/lib/search-params";

function TabHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <header className="mb-7">
      <p className="text-xs font-semibold tracking-[0.16em] text-emerald uppercase">{eyebrow}</p>
      <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
    </header>
  );
}

function firstName(name: string, fallback: string) {
  return name.split(" ")[0] || fallback;
}

/* ---------------- ADMIN ---------------- */
export function AdminTabView({
  tab,
  params,
  overview,
}: {
  tab: string;
  params: RawSearchParams;
  overview: ReactNode;
}) {
  const sp = Promise.resolve(params);
  const map: Record<string, { label: string; node: ReactNode; ownHeader?: boolean }> = {
    users: { label: "Users", node: <AdminUsersPage searchParams={sp} />, ownHeader: true },
    applications: { label: "Seller applications", node: <AdminSellersPage searchParams={sp} />, ownHeader: true },
    sellers: { label: "Manage sellers", node: <AdminSellersPage searchParams={sp} />, ownHeader: true },
    listings: { label: "Listings", node: <AdminListingsPage searchParams={sp} />, ownHeader: true },
    categories: { label: "Categories", node: <AdminCategoriesPage />, ownHeader: true },
    orders: { label: "Orders", node: <AdminOrdersPage searchParams={sp} />, ownHeader: true },
    payments: { label: "Payments", node: <AdminTransactionsPage searchParams={sp} />, ownHeader: true },
    reviews: { label: "Reviews", node: <AdminReviewsPage searchParams={sp} />, ownHeader: true },
    reports: { label: "Reports", node: <AdminReportsPanel /> },
    profile: { label: "Profile", node: <ProfilePage />, ownHeader: true },
  };

  if (tab === "overview" || !map[tab]) {
    return (
      <div>
        <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-emerald uppercase">Admin dashboard</p>
        {overview}
      </div>
    );
  }

  const entry = map[tab];
  return (
    <div className="space-y-6">
      {entry.ownHeader ? null : (
        <TabHeading
          eyebrow="Admin dashboard"
          title={entry.label}
          subtitle="Here's what's happening in your marketplace."
        />
      )}
      {entry.node}
    </div>
  );
}

/* ---------------- SELLER ---------------- */
export function SellerTabView({
  tab,
  params,
  overview,
  sellerStatus,
  userName,
}: {
  tab: string;
  params: RawSearchParams;
  overview: ReactNode;
  sellerStatus: string | null;
  userName: string;
}) {
  const isPending = sellerStatus !== "approved";

  if (isPending) {
    if (tab === "profile") {
      return <ProfilePage />;
    }
    return (
      <div className="space-y-6">
        <TabHeading
          eyebrow="Seller dashboard"
          title={`Hello, ${firstName(userName, "seller")}.`}
          subtitle="Your little corner of the marketplace."
        />

        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <Clock className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden />
          <div>
            <p className="font-semibold">
              {sellerStatus === "rejected" ? "Seller application: rejected" : "Seller application: pending"}
            </p>
            <p className="mt-1 text-sm text-amber-800">
              Your account must be approved before you can create listings.
            </p>
            <Link
              href="/dashboard/seller/status"
              className="mt-3 inline-block text-xs font-semibold text-amber-900 underline"
            >
              View application details &amp; support
            </Link>
          </div>
        </div>

        {tab === "overview" || !tab ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["My listings", "0"],
                ["Orders received", "0"],
                ["Earnings", "৳0"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200/70">
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="mt-2 font-heading text-3xl font-bold text-slate-900 tabular-nums">{value}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-200/70">
              <p className="font-semibold text-slate-800">Your seller space is waiting for approval</p>
              <p className="mt-2 text-sm text-slate-500">
                Once an administrator approves your seller account, your listings, orders and earnings
                will appear here.
              </p>
            </div>
          </>
        ) : (
          <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-200/70">
            <PlusCircle className="mx-auto size-8 text-slate-300" aria-hidden />
            <p className="mt-3 font-semibold text-slate-800">Available after seller approval</p>
            <p className="mt-1 text-sm text-slate-500">
              This section unlocks as soon as your seller application is approved.
            </p>
          </div>
        )}
      </div>
    );
  }

  const sp = Promise.resolve(params);
  const editId = firstParam(params.id);
  const map: Record<string, { label: string; node: ReactNode; ownHeader?: boolean }> = {
    listings: { label: "My listings", node: <SellerListingsPage searchParams={sp} />, ownHeader: true },
    new: { label: "Create listing", node: <CreateListingPage />, ownHeader: true },
    edit: {
      label: "Edit listing",
      ownHeader: Boolean(editId),
      node: editId ? (
        <EditListingPage params={Promise.resolve({ id: editId })} />
      ) : (
        <p className="rounded-2xl bg-white p-8 text-sm text-slate-600 ring-1 ring-slate-200/70">
          Choose a listing from{" "}
          <Link href="/dashboard/seller?tab=listings" className="font-semibold text-emerald underline">
            My listings
          </Link>{" "}
          to edit it.
        </p>
      ),
    },
    orders: { label: "My sales", node: <SellerSalesPage searchParams={sp} />, ownHeader: true },
    purchases: { label: "My purchases", node: <SellerPurchasesPage searchParams={sp} />, ownHeader: true },
    earnings: { label: "Earnings", node: <SellerEarningsPanel /> },
    reviews: { label: "Reviews", node: <SellerReviewsPanel /> },
    profile: { label: "Profile", node: <ProfilePage />, ownHeader: true },
  };

  if (tab === "overview" || !map[tab]) {
    return (
      <div>
        <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-emerald uppercase">Seller dashboard</p>
        {overview}
      </div>
    );
  }

  const entry = map[tab];
  return (
    <div className="space-y-6">
      {entry.ownHeader ? null : (
        <TabHeading eyebrow="Seller dashboard" title={entry.label} subtitle="Your little corner of the marketplace." />
      )}
      {entry.node}
    </div>
  );
}

/* ---------------- USER / BUYER ---------------- */
export function UserTabView({
  tab,
  params,
  overview,
}: {
  tab: string;
  params: RawSearchParams;
  overview: ReactNode;
  userName: string;
}) {
  const sp = Promise.resolve(params);
  const map: Record<string, { label: string; node: ReactNode }> = {
    orders: { label: "My orders", node: <BuyerOrdersPage searchParams={sp} /> },
    payments: { label: "Payments", node: <BuyerPaymentsPanel /> },
    wishlist: { label: "Wishlist", node: <BuyerWishlistPage /> },
    reviews: { label: "My reviews", node: <BuyerReviewsPage searchParams={sp} /> },
    profile: { label: "Profile", node: <ProfilePage /> },
    seller: { label: "Become a seller", node: <DashboardBecomeSellerPage /> },
  };

  if (tab === "overview" || !map[tab]) {
    return (
      <div>
        <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-emerald uppercase">User dashboard</p>
        {overview}
      </div>
    );
  }

  const entry = map[tab];
  return <div className="space-y-6">{entry.node}</div>;
}
