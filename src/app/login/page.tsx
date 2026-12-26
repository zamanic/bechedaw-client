import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { LiveLogin } from "@/components/auth/live-login";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth-server";
import { dashboardPathFor } from "@/lib/nav";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to Bechedaw — good finds, better stories.",
};

export default function LoginPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<div className="bc-shell py-16"><Skeleton className="mx-auto h-96 max-w-4xl rounded-3xl" /></div>}>
      <LoginGate searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginGate({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const user = await getCurrentUser();
  if (user) {
    const params = await searchParams;
    const raw = typeof params.redirectTo === "string" ? params.redirectTo : "";
    const target = raw.startsWith("/") && !raw.startsWith("//") ? raw : dashboardPathFor(user.role);
    redirect(target);
  }

  return (
    <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-4xl rounded-3xl" />}>
      <LiveLogin />
    </Suspense>
  );
}
