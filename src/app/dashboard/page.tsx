import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-server";
import { dashboardPathFor } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

/**
 * `/dashboard` is a router, not a screen: it forwards each role to the one
 * dashboard they own. Kept out of the rail so no role ever lands here twice.
 */
export default function DashboardIndexPage() {
  return (
    <Suspense fallback={<RouterSkeleton />}>
      <RoleRouter />
    </Suspense>
  );
}

async function RoleRouter() {
  const user = await getCurrentUser();
  // Returning `redirect()` keeps the function's type `Promise<never>`, which is
  // what lets this render as a component at all.
  return redirect(dashboardPathFor(user?.role));
}

function RouterSkeleton() {
  return (
    <div className="space-y-6">
      <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
      <div className="bc-shimmer h-9 w-72 rounded-lg bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bc-shimmer h-36 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
