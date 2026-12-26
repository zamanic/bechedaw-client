import type { ReactNode } from "react";
import { Suspense } from "react";

import { DashboardRail } from "@/components/dashboard/dashboard-rail";
import { getCurrentUser } from "@/lib/auth-server";
import { DASHBOARD_NAV } from "@/lib/nav";

/**
 * Dashboard shell matching the live reference: a left white nav card with
 * text-only links and the active page in a pale mint pill.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-[#f8faf9]">
      <div className="bc-shell py-8 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:items-start">
          <Suspense fallback={<RailFallback />}>
            <DashboardAside />
          </Suspense>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}

async function DashboardAside() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <aside className="lg:sticky lg:top-24">
      <nav
        aria-label="Dashboard sections"
        className="rounded-2xl bg-white p-3 shadow-xs ring-1 ring-slate-200/70"
      >
        <Suspense fallback={<RailFallback inner />}>
          <DashboardRail items={DASHBOARD_NAV[user.role]} />
        </Suspense>
      </nav>
    </aside>
  );
}

function RailFallback({ inner = false }: { inner?: boolean }) {
  const list = (
    <div className="space-y-1.5 p-1">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-10 animate-pulse rounded-xl bg-slate-100" />
      ))}
    </div>
  );
  if (inner) return list;
  return <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-200/70">{list}</div>;
}
