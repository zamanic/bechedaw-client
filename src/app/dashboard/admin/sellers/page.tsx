import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, ShieldCheck, Store } from "lucide-react";

import {
  DashboardSearchFilter,
  DashboardSelectFilter,
} from "@/components/dashboard/list-filter";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { SellerApplicationActions } from "@/components/dashboard/seller-manager";
import { UserActions } from "@/components/dashboard/user-manager";
import { EmptyState } from "@/components/empty-state";
import { ApplicationStatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/guards";
import { firstParam, pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABEL,
  formatDate,
  type AdminUser,
  type Paginated,
  type SellerApplication,
} from "@/lib/types";

export const metadata: Metadata = {
  title: "Seller applications",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 12;

const STATUS_OPTIONS = APPLICATION_STATUSES.map((status) => ({
  value: status,
  label: APPLICATION_STATUS_LABEL[status],
}));

const SELLER_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function AdminSellersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<SellersSkeleton />}>
      <ApplicationsList searchParams={searchParams} />
    </Suspense>
  );
}

async function ApplicationsList({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin();

  const params = await searchParams;
  const status = firstParam(params.status);
  const sellerStatus = firstParam(params.sellerStatus);
  const sellerQ = firstParam(params.sellerQ);
  const page = pageParam(params.page);

  const [result, sellersResult] = await Promise.all([
    serverFetch<Paginated<SellerApplication>>(
      `/api/seller-applications?${queryString({ status, page, pageSize: PAGE_SIZE })}`,
      { auth: true }
    ),
    serverFetch<Paginated<AdminUser>>(
      `/api/admin/users?${queryString({
        role: "seller",
        sellerStatus,
        q: sellerQ,
        pageSize: 50,
      })}`,
      { auth: true }
    ),
  ]);

  const applications = result?.data ?? [];
  const sellers = sellersResult?.data ?? [];
  const pagination = result?.pagination ?? null;
  const basePath = `/dashboard/admin/sellers?${queryString({ status, sellerStatus, sellerQ })}`;

  return (
    <div className="space-y-10">
      <DashboardPageHeader
        title="Sellers & applications."
        description="Review pending applications, filter seller accounts by approval status, suspend sellers and inspect each seller's listings and sales."
      />

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-semibold text-ink">
            Seller accounts ({sellersResult?.pagination?.totalItems ?? sellers.length})
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <DashboardSearchFilter
              param="sellerQ"
              value={sellerQ}
              placeholder="Search seller name or email"
              label="Search sellers"
              className="w-full sm:w-64"
            />
            <DashboardSelectFilter
              param="sellerStatus"
              value={sellerStatus}
              options={SELLER_STATUS_OPTIONS}
              allLabel="All seller statuses"
              label="Seller status"
              className="w-full sm:w-56"
            />
          </div>
        </div>

        {sellers.length === 0 ? (
          <div className="rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
            <Store className="mx-auto mb-2 size-5 text-emerald" aria-hidden />
            No seller accounts match this filter.
          </div>
        ) : (
          <ul className="space-y-3">
            {sellers.map((seller) => (
              <li key={seller.id} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-ink">{seller.name || "Unnamed seller"}</p>
                      <span className="rounded-full bg-emerald-tint px-2.5 py-0.5 text-[11px] font-semibold text-emerald">
                        {seller.sellerStatus || "approved"}
                      </span>
                      {seller.isBanned ? (
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                          Suspended
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {seller.businessName ? `${seller.businessName} · ` : ""}
                      {seller.email} · joined {formatDate(seller.createdAt)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs font-semibold text-emerald">
                      <Link href={`/dashboard/admin/listings?sellerId=${seller.id}`} className="hover:underline">
                        View listings
                      </Link>
                      <Link href={`/dashboard/admin/orders?sellerId=${seller.id}`} className="hover:underline">
                        View sales
                      </Link>
                      <Link href={`/sellers/${seller.id}`} className="hover:underline">
                        Storefront
                      </Link>
                    </div>
                  </div>
                  <UserActions
                    userId={seller.id}
                    name={seller.name || seller.email}
                    role={seller.role}
                    isBanned={seller.isBanned}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-lg font-semibold text-ink">Seller applications</h2>

      <DashboardSelectFilter
        param="status"
        value={status}
        options={STATUS_OPTIONS}
        allLabel="All applications"
        label="Application status"
        className="w-full sm:w-64"
      />

      {!result ? (
        <EmptyState
          icon={ShieldCheck}
          title="We could not load the application queue"
          description="The admin service did not respond just now. Nothing has been decided — reload the page to try again."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={status ? "No applications with that status" : "No applications yet"}
          description={
            status
              ? "Try a different status, or clear the filter to see the whole queue."
              : "When a buyer applies to sell, their request lands here with the document they uploaded."
          }
          actionLabel="Clear the filter"
          actionHref="/dashboard/admin/sellers"
        />
      ) : (
        <ul className="space-y-3">
          {applications.map((application) => (
            <li key={application.id} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium text-ink">
                      {application.businessName || "Unnamed business"}
                    </p>
                    <ApplicationStatusBadge status={application.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {application.applicantName || "Unknown applicant"} ·{" "}
                    {application.applicantEmail || "no email on file"} · applied{" "}
                    {formatDate(application.createdAt)}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {application.businessDescription || "No business description provided."}
                  </p>

                  {application.reviewNote ? (
                    <p className="mt-3 rounded-lg bg-secondary/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-ink">Reviewer note: </span>
                      {application.reviewNote}
                    </p>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                    {/^(https?:\/\/|\/images\/)/i.test(application.nidOrDocument) ? (
                      <a
                        href={application.nidOrDocument}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-emerald hover:underline"
                      >
                        View uploaded document
                        <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    ) : (
                      <span className="text-muted-foreground">No document uploaded.</span>
                    )}
                    {application.reviewedAt ? (
                      <span className="text-muted-foreground">
                        Decided {formatDate(application.reviewedAt)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="shrink-0 lg:pt-1">
                  <SellerApplicationActions
                    applicationId={application.id}
                    applicantName={application.applicantName}
                    businessName={application.businessName}
                    status={application.status}
                  />
                </div>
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
          label="Application pages"
        />
      ) : null}
      </section>
    </div>
  );
}

function SellersSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-64 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="bc-shimmer h-16 w-full rounded-lg bg-muted sm:w-64" />
      <div className="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bc-shimmer h-40 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
