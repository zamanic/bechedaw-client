import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";

/**
 * BetterAuth server instance — the single source of identity for Bechedaw.
 *
 *  • users live in BetterAuth's `users` collection (`modelName: "users"`, spec name)
 *  • our extra profile fields ride along as `additionalFields`
 *  • the `jwt()` plugin exposes `/api/auth/jwks`, which the Express server
 *    fetches to verify bearer tokens — no shared secret between the tiers.
 */

const CLIENT_URL = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const DB_NAME = process.env.DB_NAME ?? "bechedaw";

const uri = process.env.BETTER_AUTH_DB_URL ?? process.env.MONGODB_URI;
if (!uri) {
  throw new Error("BetterAuth needs BETTER_AUTH_DB_URL (or MONGODB_URI) to be set.");
}

/** One pooled client per process — hot reloads would otherwise leak sockets. */
const globalForMongo = globalThis as unknown as { __bechedawMongo?: MongoClient };
const client =
  globalForMongo.__bechedawMongo ??
  new MongoClient(uri, {
    appName: "Bechedaw",
    // Serverless defaults. Bound the connect so an unreachable cluster fails in
    // seconds instead of stalling a render for the 30s driver default, and keep
    // the pool small because every Vercel instance keeps its own connections.
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    maxPoolSize: 5,
    minPoolSize: 0,
  });
globalForMongo.__bechedawMongo = client;

const db = client.db(DB_NAME);

/**
 * Make the pooled client usable again after a connect that failed.
 *
 * A failed connect — Atlas briefly unreachable, a 10s server-selection timeout —
 * leaves `client.topology` pointing at a topology that has been *closed*, and
 * the driver then keeps using that field for every later operation without
 * checking it, so nothing ever reconnects and every session read rejects with
 * `MongoTopologyClosedError` for the life of the process.
 *
 * `connect()` returns immediately while a topology is open and builds a fresh
 * one when it isn't, so awaiting it before a session read heals the instance at
 * no cost on the happy path. It never throws here: when Atlas is genuinely down
 * the caller still needs to degrade gracefully, and the next request retries.
 */
export async function ensureMongoConnected(): Promise<boolean> {
  try {
    await client.connect();
    return true;
  } catch {
    return false;
  }
}

/** Only these two can be self-selected at sign-up — `admin` never can. */
const SIGNUP_ROLES = ["user", "seller"] as const;
type SignupRole = (typeof SIGNUP_ROLES)[number];

export const auth = betterAuth({
  appName: "Bechedaw",
  baseURL: CLIENT_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client }),
  trustedOrigins: (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? CLIENT_URL)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  socialProviders: {
    google: {
      clientId: process.env.BETTER_AUTH_GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.BETTER_AUTH_GOOGLE_SECRET ?? "",
      // Explicit default role for Google sign-ins (the Google Doc helper uses
      // mapProfileToUser with the course's role set; Bechedaw uses user/seller/admin).
      mapProfileToUser: () => ({ role: "user" }),
    },
  },

  user: {
    // Assignment 10 Data Design names this MongoDB collection `users`.
    modelName: "users",
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: true },
      sellerStatus: { type: "string", required: false, defaultValue: null },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
      businessName: { type: "string", required: false, input: true },
      businessDescription: { type: "string", required: false, input: true },
      profileImage: { type: "string", required: false, input: true },
    },
  },

  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    },
  },

  plugins: [
    jwt({
      jwt: {
        issuer: CLIENT_URL,
        audience: CLIENT_URL,
        expirationTime: "1h",
      },
    }),
  ],

  hooks: {
    // Assignment 10 §Auth: password complexity is enforced on the server too,
    // not only by the registration form (min 6, >=1 uppercase, >=1 lowercase).
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = ctx.body as { password?: unknown } | undefined;
      const password = typeof body?.password === "string" ? body.password : "";
      if (
        password.length < 6 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password)
      ) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be at least 6 characters and include at least one uppercase and one lowercase letter.",
        });
      }
    }),
  },

  /**
   * Server-side role clamp. Whatever the sign-up form sends, an account can
   * only ever be created as `user` (buyer) or `seller` — never `admin`.
   */
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          // Live parity: banned accounts cannot start a new session at all.
          const rawId = String(session.userId ?? "");
          const query = /^[0-9a-fA-F]{24}$/.test(rawId)
            ? { _id: new ObjectId(rawId) }
            : { id: rawId };
          const userDoc = await db.collection("users").findOne(query);
          if (userDoc?.isBanned) {
            throw new APIError("FORBIDDEN", { message: "Your account is banned." });
          }
          return { data: session };
        },
      },
    },
    user: {
      create: {
        before: async (user) => {
          const requested = String((user as { role?: unknown }).role ?? "");
          const role: SignupRole = (SIGNUP_ROLES as readonly string[]).includes(requested)
            ? (requested as SignupRole)
            : "user";
          const sellerStatus = role === "seller" ? "pending" : null;
          const image = (user as { image?: string | null }).image;
          const profileImage =
            (user as { profileImage?: string | null }).profileImage || image || undefined;
          return {
            data: {
              ...user,
              role,
              sellerStatus,
              ...(profileImage ? { profileImage } : {}),
            },
          };
        },
      },
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;
