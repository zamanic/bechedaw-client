import { redirect } from "next/navigation";

import { getCurrentUser, type CurrentUser } from "@/lib/auth-server";

/**
 * Server-component guards for private routes. Three layers protect private
 * data: `src/proxy.ts` (cookie check), these guards (real session + role),
 * and Express `verifyToken` + `verifyAdmin` / `verifyApprovedSeller`.
 */
export async function requireUser(redirectTo: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser("/dashboard/admin");
  if (user.role !== "admin") redirect("/unauthorized");
  return user;
}

/**
 * Legacy seller subpages require an approved seller. Pending/rejected sellers
 * are sent to `/dashboard/seller`, which renders the live "awaiting approval"
 * state and tabs instead of bouncing them off the seller dashboard entirely.
 */
export async function requireApprovedSeller(): Promise<CurrentUser> {
  const user = await requireUser("/dashboard/seller");
  if (user.role === "admin") redirect("/dashboard/admin");
  if (user.role !== "seller" || user.sellerStatus !== "approved") {
    redirect("/dashboard/seller");
  }
  return user;
}
