import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Users } from "lucide-react";

import {
  DashboardSearchFilter,
  DashboardSelectFilter,
} from "@/components/dashboard/list-filter";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { UserActions } from "@/components/dashboard/user-manager";
import { EmptyState } from "@/components/empty-state";
import { ApplicationStatusBadge } from "@/components/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/guards";
import { firstParam, pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABEL,
  ROLE_LABEL,
  ROLES,
  formatDate,
  initials,
  type AdminUser,
  type Paginated,
  type Role,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Users",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 15;

const BADGE = "rounded-full border-0 ring-1 ring-inset";

const ROLE_CLASS: Record<Role, string> = {
  admin: "bg-condition-refurbished/12 text-condition-refurbished ring-condition-refurbished/25",
  seller: "bg-emerald-tint text-emerald ring-emerald/25",
  user: "bg-muted text-muted-foreground ring-foreground/15",
};

const ROLE_OPTIONS = ROLES.map((role) => ({ value: role, label: ROLE_LABEL[role] }));
const SELLER_STATUS_OPTIONS = APPLICATION_STATUSES.map((status) => ({
  value: status,
  label: APPLICATION_STATUS_LABEL[status],
}));

const BANNED_OPTIONS = [{ value: "true", label: "Suspended only" }];

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<UsersSkeleton />}>
      <UsersList searchParams={searchParams} />
    </Suspense>
  );
}

async function UsersList({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin();

  const params = await searchParams;
  const q = firstParam(params.q);
  const role = firstParam(params.role);
  const sellerStatus = firstParam(params.sellerStatus);
  const banned = firstParam(params.banned);
  const page = pageParam(params.page);

  const result = await serverFetch<Paginated<AdminUser>>(
    `/api/admin/users?${queryString({ q, role, sellerStatus, banned, page, pageSize: PAGE_SIZE })}`,
    { auth: true }
  );

  const users = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const filtering = Boolean(q || role || sellerStatus || banned);
  const basePath = `/dashboard/admin/users?${queryString({ q, role, sellerStatus, banned })}`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Member directory."
        description="Search every account by name, email or business, then suspend, reinstate or promote it. Suspending never deletes anything — the account simply stops being able to buy, sell or review."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardSearchFilter
          value={q}
          label="Search people"
          placeholder="Name, email or business"
        />
        <DashboardSelectFilter
          param="role"
          value={role}
          options={ROLE_OPTIONS}
          allLabel="All roles"
          label="Role"
        />
        <DashboardSelectFilter
          param="sellerStatus"
          value={sellerStatus}
          options={SELLER_STATUS_OPTIONS}
          allLabel="Any seller status"
          label="Seller status"
        />
        <DashboardSelectFilter
          param="banned"
          value={banned}
          options={BANNED_OPTIONS}
          allLabel="Everyone"
          label="Account standing"
        />
      </div>

      {!result ? (
        <EmptyState
          icon={Users}
          title="We could not load the member directory"
          description="The admin service did not respond just now. Nothing has changed — reload the page to try again."
          actionLabel="Back to the control room"
          actionHref="/dashboard/admin"
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title={filtering ? "No accounts match those filters" : "No accounts yet"}
          description={
            filtering
              ? "Try a shorter search term, or clear a filter to widen the net."
              : "Accounts appear here the moment someone registers."
          }
          actionLabel="Clear the filters"
          actionHref="/dashboard/admin/users"
        />
      ) : (
        <ul className="space-y-3">
          {users.map((user) => (
            <li key={user.id} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar size="lg" className="shrink-0">
                    {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                    <AvatarFallback>{initials(user.name || user.email)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium text-ink">{user.name || "Unnamed account"}</p>
                      <Badge className={cn(BADGE, ROLE_CLASS[user.role])}>{ROLE_LABEL[user.role]}</Badge>
                      {user.sellerStatus ? (
                        <ApplicationStatusBadge status={user.sellerStatus} />
                      ) : null}
                      {user.isBanned ? (
                        <Badge className={cn(BADGE, "bg-status-failed/12 text-status-failed ring-status-failed/25")}>
                          Suspended
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{user.email}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {user.businessName ? `${user.businessName} · ` : ""}Joined{" "}
                      {formatDate(user.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href={`/dashboard/admin/users/${user.id}`}
                    className="text-xs font-semibold text-emerald hover:underline"
                  >
                    Details & orders
                  </Link>
                  <UserActions
                    userId={user.id}
                    name={user.name || user.email}
                    role={user.role}
                    isBanned={user.isBanned}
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
          label="Member pages"
        />
      ) : null}
    </div>
  );
}

function UsersSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-28 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-64 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bc-shimmer h-16 rounded-lg bg-muted" />
        ))}
      </div>
      <div className="space-y-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bc-shimmer h-24 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
