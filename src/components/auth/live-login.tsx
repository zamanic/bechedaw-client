"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ShieldCheck } from "lucide-react";

import { GoogleIcon } from "@/components/auth/google-icon";
import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth-client";
import { dashboardPathFor } from "@/lib/nav";
import type { Role } from "@/lib/types";

const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === "true";

function safeRedirect(target: string | null): string | null {
  if (target && target.startsWith("/") && !target.startsWith("//")) return target;
  return null;
}

interface DemoAccount {
  label: string;
  hint: string;
  email: string;
  password: string;
  role: Role;
  tone: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  { label: "Admin", hint: "Moderation & reports", email: "admin@bechedaw.com", password: "Admin123", role: "admin", tone: "bg-emerald-700" },
  { label: "Approved Seller", hint: "Listings, sales & earnings", email: "seller@bechedaw.com", password: "Seller123", role: "seller", tone: "bg-teal-600" },
  { label: "Pending Seller", hint: "Awaiting approval state", email: "pending@bechedaw.com", password: "Seller123", role: "seller", tone: "bg-amber-500" },
  { label: "Buyer", hint: "Orders, wishlist & reviews", email: "buyer@bechedaw.com", password: "Buyer123", role: "user", tone: "bg-slate-700" },
  { label: "Banned User", hint: "Blocked at sign-in", email: "banned@bechedaw.com", password: "Buyer123", role: "user", tone: "bg-red-500" },
];

/** Live-styled two-column login backed by real Better Auth accounts. */
export function LiveLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get("redirectTo"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [socialPending, setSocialPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function doLogin(loginEmail: string, loginPassword: string, fallbackRole?: Role) {
    setPending(true);
    setErrorMessage("");
    try {
      const { data, error } = await signIn.email({ email: loginEmail, password: loginPassword });
      if (error) {
        const msg = error.message || "That email and password don't match our records.";
        setErrorMessage(msg);
        return;
      }
      const signedUser = data?.user as { role?: string | null } | undefined;
      const role = (signedUser?.role ?? fallbackRole ?? "user") as Role;
      router.replace(redirectTo || dashboardPathFor(role));
      router.refresh();
    } catch (thrown) {
      setErrorMessage(
        thrown instanceof Error ? thrown.message : "Could not sign in right now. Please try again."
      );
    } finally {
      setPending(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!email.trim() || password.length < 6) {
      setErrorMessage("Enter your email address and a password of at least 6 characters.");
      return;
    }
    await doLogin(email.trim(), password);
  }

  async function handleGoogle() {
    setSocialPending(true);
    const { error } = await signIn.social({ provider: "google", callbackURL: redirectTo || "/dashboard" });
    if (error) {
      setSocialPending(false);
      setErrorMessage(error.message || "Google sign-in is unavailable right now.");
    }
  }

  return (
    <div className="bc-shell py-10 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/80 shadow-sm lg:grid-cols-2">
        {/* Left column: form */}
        <div className="p-7 sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-emerald uppercase">
            Welcome to the community
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Good to see you again.
          </h1>
          <p className="mt-2 text-sm text-slate-500">Log in and pick up where you left off.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="login-email">Email address</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="h-11 rounded-xl"
              />
            </div>

            {errorMessage ? (
              <div role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700 ring-1 ring-red-200">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <Button
              type="submit"
              size="lg"
              disabled={pending}
              className="h-12 w-full rounded-xl bg-emerald text-base font-semibold text-white hover:bg-emerald/90"
            >
              {pending ? <Spinner /> : null}
              {pending ? "Logging in..." : "Log in"}
            </Button>

            {GOOGLE_ENABLED ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleGoogle}
                disabled={socialPending}
                className="h-11 w-full rounded-xl gap-2"
              >
                <GoogleIcon /> {socialPending ? "Opening Google..." : "Continue with Google"}
              </Button>
            ) : null}
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New around here?{" "}
            <Link href="/register" className="font-semibold text-emerald hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        {/* Right column: pale mint test-account cards */}
        <div className="bg-[#e8f2ed] p-7 sm:p-10">
          <div className="flex items-center gap-2 text-emerald">
            <ShieldCheck className="size-5" aria-hidden />
            <h2 className="font-heading text-lg font-semibold text-slate-900">Test accounts</h2>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with a seeded local account to explore each role&apos;s dashboard. These connect to
            the live local database — nothing is simulated in the browser.
          </p>

          <div className="mt-6 space-y-3">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                disabled={pending}
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                  void doLogin(account.email, account.password, account.role);
                }}
                className="group flex w-full items-center gap-3.5 rounded-2xl bg-white p-3.5 text-left ring-1 ring-emerald-900/5 transition hover:-translate-y-0.5 hover:ring-emerald/40 disabled:opacity-60"
              >
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold text-white ${account.tone}`}>
                  {account.label.charAt(0)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-900 group-hover:text-emerald">
                    {account.label}
                  </span>
                  <span className="block truncate text-xs text-slate-500">{account.email}</span>
                  <span className="block text-[11px] text-slate-400">{account.hint}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
