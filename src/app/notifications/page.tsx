import type { Metadata } from "next";
import { Suspense } from "react";
import { BellOff, Inbox } from "lucide-react";

import { DashboardSelectFilter } from "@/components/dashboard/list-filter";
import { DashboardPagination } from "@/components/dashboard/pagination";
import { MarkAllReadButton, NotificationList } from "@/components/notifications/notification-list";
import { EmptyState } from "@/components/empty-state";
import { requireUser } from "@/lib/guards";
import { firstParam, pageParam, queryString, type RawSearchParams } from "@/lib/search-params";
import { serverFetch } from "@/lib/server-api";
import type { Notification, Paginated } from "@/lib/types";

export const metadata: Metadata = {
  title: "Notifications",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 12;

const UNREAD_OPTIONS = [{ value: "true", label: "Unread only" }];

type Feed = Paginated<Notification> & { unread: number };

/**
 * The notification centre — the full feed behind the header's bell.
 *
 * Paging and the unread filter live in the URL and are applied by MongoDB, so
 * the count in the header and the rows here always come from the same query.
 */
export default function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<NotificationsSkeleton />}>
        <NotificationsView searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function NotificationsView({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireUser("/notifications");

  const params = await searchParams;
  const unreadOnly = firstParam(params.unread) === "true";
  const page = pageParam(params.page);

  const result = await serverFetch<Feed>(
    `/api/notifications?${queryString({
      unread: unreadOnly ? "true" : "",
      page,
      pageSize: PAGE_SIZE,
    })}`,
    { auth: true }
  );

  const items = result?.data ?? [];
  const pagination = result?.pagination ?? null;
  const unread = result?.unread ?? 0;
  const basePath = `/notifications${unreadOnly ? "?unread=true" : ""}`;

  return (
    <div className="space-y-8">
      <header className="border-b border-border/70 pb-6">
        <p className="bc-eyebrow">Your account</p>
        <h1 className="bc-h1 mt-3 font-bold text-ink">Notifications.</h1>
        <p className="bc-body mt-3 max-w-2xl text-muted-foreground">
          Order updates, moderation decisions on your listings, seller-application results and price
          drops on your wishlist — everything Bechedaw has told you, newest first.
        </p>
      </header>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <DashboardSelectFilter
          param="unread"
          value={unreadOnly ? "true" : ""}
          options={UNREAD_OPTIONS}
          allLabel="Everything"
          label="Show"
          className="w-full sm:w-56"
        />
        <MarkAllReadButton disabled={unread === 0} />
      </div>

      {!result ? (
        <EmptyState
          icon={BellOff}
          title="We could not load your notifications"
          description="The notification service did not respond just now. Nothing is lost — reload the page to try again."
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={unreadOnly ? "Nothing unread" : "No notifications yet"}
          description={
            unreadOnly
              ? "You have read everything Bechedaw has sent you. Switch back to Everything to see the full history."
              : "When an order moves, a listing is reviewed or a wishlisted price drops, it appears here."
          }
          actionLabel="Explore listings"
          actionHref="/listings"
        />
      ) : (
        <NotificationList items={items} />
      )}

      {pagination ? (
        <DashboardPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          basePath={basePath}
          label="Notification pages"
        />
      ) : null}
    </div>
  );
}

function NotificationsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-28 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-9 w-64 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="bc-shimmer h-9 w-full rounded-lg bg-muted sm:w-56" />
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="bc-shimmer h-24 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
