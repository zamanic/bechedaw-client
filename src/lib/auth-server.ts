import { headers } from "next/headers";
import { connection } from "next/server";
import { auth, ensureMongoConnected } from "@/lib/auth";
import type { Role } from "@/lib/types";

/**
 * Server-side auth helpers for server components, route handlers and layouts.
 * The browser equivalent lives in `auth-client.ts`.
 *
 * Every helper below starts with `await connection()`: Better Auth compares
 * `session.expiresAt` against the clock (`new Date()`) and jose stamps JWTs
 * with `Date.now()`. Under Cache Components those clock reads are rejected
 * during the prerender pass, so the session is explicitly deferred to request
 * time — the same intent as reading `headers()`, made visible to the compiler.
 *
 * They also heal the Mongo client and never throw. A session read is not
 * allowed to take a route to `src/app/error.tsx`: with no readable session the
 * page renders its signed-out state, which is the honest answer, and a private
 * route sends the visitor to `/sign-in` — never to "Something interrupted that
 * page."
 */

/** The active session, or null. */
export async function getServerSession() {
  await connection();
  await ensureMongoConnected();
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (error) {
    console.error("[bechedaw] session read failed:", error);
    return null;
  }
}

/** Docx Google Doc helper — the raw Better Auth session for the current request. */
export async function getUserSession() {
  await connection();
  await ensureMongoConnected();
  return auth.api.getSession({ headers: await headers() });
}

/** A fresh JWT for the Express API, or null when signed out. */
export async function getServerJwtToken(): Promise<string | null> {
  await connection();
  await ensureMongoConnected();
  try {
    const result = await auth.api.getToken({ headers: await headers() });
    return result?.token ?? null;
  } catch (error) {
    console.error("[bechedaw] token read failed:", error);
    return null;
  }
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  image: string;
  role: Role;
  sellerStatus: "pending" | "approved" | "rejected" | null;
  phone: string;
  address: string;
  businessName: string;
  businessDescription: string;
  profileImage: string;
  createdAt: string | null;
}

/** The signed-in user with our additional fields typed in. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getServerSession();
  if (!session?.user) return null;

  const user = session.user as typeof session.user & {
    role?: string | null;
    sellerStatus?: string | null;
    phone?: string | null;
    address?: string | null;
    businessName?: string | null;
    businessDescription?: string | null;
    profileImage?: string | null;
    createdAt?: Date | string | null;
  };

  const sellerStatus =
    user.sellerStatus === "approved" || user.sellerStatus === "pending" || user.sellerStatus === "rejected"
      ? user.sellerStatus
      : null;

  return {
    id: user.id,
    name: user.name ?? "",
    email: user.email ?? "",
    image: user.image ?? "",
    role: (user.role ?? "user") as Role,
    sellerStatus,
    phone: user.phone ?? "",
    address: user.address ?? "",
    businessName: user.businessName ?? "",
    businessDescription: user.businessDescription ?? "",
    profileImage: user.profileImage ?? "",
    createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
  };
}
