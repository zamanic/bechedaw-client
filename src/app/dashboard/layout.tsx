import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { DashboardRail } from "@/components/dashboard/dashboard-rail";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser, type CurrentUser } from "@/lib/auth-server";
import { DASHBOARD_NAV, type NavLink } from "@/lib/nav";
import { APPLICATION_STATUS_LABEL, initials, ROLE_LABEL } from "@/lib/types";

/**
 * The dashboard shell: one identity card plus one rail, on a single
 * full-height page. The rail is built from the role's `DASHBOARD_NAV` entry on
 * the server, so a section a role may not open is never rendered as a link.
 *
 * The session read is request-time, so the aside sits behind `<Suspense>` —
 * the shell itself still prerenders, and only the rail waits for the cookie.
 */

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bc-shell py-8 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        <Suspense fallback={<AsideFallback />}>
          <DashboardAside />
        </Suspense>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

async function DashboardAside() {
  const user = await getCurrentUser();
  // `src/proxy.ts` already bounced an anonymous visitor to /sign-in; this is
  // the second layer that refuses to render a shell without a real session.
  if (!user) return null;

  const items = railItems(user);

  return (
    <div className="space-y-5 lg:sticky lg:top-24">
      <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        <div className="flex items-center gap-3">
          <Avatar className="size-11">
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className="bg-emerald text-sm font-semibold text-on-emerald">
              {initials(user.name || user.email)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{user.name || "Bechedaw member"}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge className="rounded-full border-0 bg-emerald-tint text-emerald">
            {ROLE_LABEL[user.role]}
          </Badge>
          {user.role !== "admin" && user.sellerStatus ? (
            <Badge className="rounded-full border-0 bg-amber-tint text-amber-ink">
              {APPLICATION_STATUS_LABEL[user.sellerStatus]}
            </Badge>
          ) : null}
        </div>
      </div>

      <nav aria-label="Dashboard sections" className="lg:rounded-2xl lg:bg-card lg:p-2 lg:ring-1 lg:ring-foreground/10">
        <DashboardRail items={items} />
      </nav>

      <div className="hidden lg:block">
        {user.role === "seller" && user.sellerStatus === "approved" ? (
          <Link
            href={`/sellers/${user.id}`}
            className="flex items-center justify-between gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:border-emerald/40 hover:text-emerald"
          >
            View public storefront
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <Link
            href="/listings"
            className="flex items-center justify-between gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:border-emerald/40 hover:text-emerald"
          >
            Browse listings
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * Pending and rejected applicants have no seller dashboard to open, so the
 * rail's "Become a Seller" slot becomes the verification tracker instead of a
 * link back to a form they have already filled in.
 */
function railItems(user: CurrentUser): NavLink[] {
  const base = DASHBOARD_NAV[user.role];
  if (user.role !== "user") return base;
  if (user.sellerStatus !== "pending" && user.sellerStatus !== "rejected") return base;

  return base.map((item) =>
    item.href === "/dashboard/user/become-seller"
      ? { label: "Application status", href: "/dashboard/seller/status" }
      : item
  );
}

function AsideFallback() {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        <div className="flex items-center gap-3">
          <div className="bc-shimmer size-11 rounded-full bg-muted" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="bc-shimmer h-3.5 w-32 rounded-full bg-muted" />
            <div className="bc-shimmer h-3 w-40 rounded-full bg-muted" />
          </div>
        </div>
        <div className="bc-shimmer mt-4 h-5 w-20 rounded-full bg-muted" />
      </div>
      <div className="space-y-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="bc-shimmer h-10 rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
