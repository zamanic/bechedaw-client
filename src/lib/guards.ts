import { redirect } from "next/navigation";

import { getCurrentUser, type CurrentUser } from "@/lib/auth-server";

/**
 * Server-component half of Challenge 3 (JWT + RBAC).
 *
 * Three layers guard a private route: `src/proxy.ts` bounces anonymous
 * visitors on the cookie alone, these guards re-check with a real session
 * lookup and send the wrong role to `/unauthorized`, and the Express API
 * re-verifies the JWT plus a live `user` projection before it reads or writes.
 *
 * None of them is decorative — a role is never read from the request body.
 */

/** Signed-in user, or a trip to `/sign-in` that returns them afterwards. */
export async function requireUser(redirectTo: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`);
  return user;
}

/** Admin-only surface. Everyone else gets the 403 page, not a 404. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser("/dashboard/admin");
  if (user.role !== "admin") redirect("/unauthorized");
  return user;
}

/**
 * An approved seller — `sellerStatus` is read live from the session, so an
 * approval takes effect the moment it lands. Pending and rejected applicants
 * are sent to their verification page instead of a wall of empty tables.
 */
export async function requireApprovedSeller(): Promise<CurrentUser> {
  const user = await requireUser("/dashboard/seller");
  if (user.role === "admin") redirect("/dashboard/admin");
  if (user.role !== "seller" || user.sellerStatus !== "approved") {
    redirect("/dashboard/seller/status");
  }
  return user;
}
