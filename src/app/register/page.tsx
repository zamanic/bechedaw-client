import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SignUpForm } from "@/components/auth/sign-up-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth-server";
import { dashboardPathFor } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Make yourself at home on Bechedaw — buy and sell pre-loved finds in Bangladesh.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="bc-shell py-16"><Skeleton className="mx-auto h-96 max-w-5xl rounded-3xl" /></div>}>
      <RegisterGate />
    </Suspense>
  );
}

async function RegisterGate() {
  const user = await getCurrentUser();
  if (user) redirect(dashboardPathFor(user.role));

  return (
    <div className="bc-shell py-10 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/80 shadow-sm lg:grid-cols-2">
        <div className="p-7 sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-emerald uppercase">
            Join Bechedaw
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Make yourself at home.
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Buy pre-loved treasures or apply to sell to your community.
          </p>

          <div className="mt-8">
            <Suspense fallback={<Skeleton className="h-80 rounded-2xl" />}>
              <SignUpForm />
            </Suspense>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already a member?{" "}
            <Link href="/login" className="font-semibold text-emerald hover:underline">
              Log in
            </Link>
          </p>
        </div>

        <div className="bg-[#e8f2ed] p-7 sm:p-10 lg:flex lg:flex-col lg:justify-center">
          <h2 className="font-heading text-2xl font-bold text-slate-900">Good finds. Better stories.</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            A little pre-loved, a lot to love. Every listing on Bechedaw is moderated, sellers are
            verified by our team, and payments are confirmed securely before anything ships.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li>✓ Browse electronics, furniture, vehicles, books and more</li>
            <li>✓ Secure card checkout with downloadable PDF receipts</li>
            <li>✓ Apply to sell and list items once an admin approves you</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
