import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, ArrowRight, BadgeCheck, Check, Clock, ShieldCheck, Store } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { SellerApplicationForm } from "@/components/seller-application-form";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth-server";
import { serverFetch } from "@/lib/server-api";
import { formatDate, type ApplicationStatus, type Role, type SellerApplication } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Become a seller",
  description:
    "Apply to sell on Bechedaw — send your business name, what you sell and a verification document, and an administrator reviews your application before any listing goes live.",
};

interface MyApplication {
  application: SellerApplication | null;
  sellerStatus: ApplicationStatus | null;
  role: Role;
}

const REVIEW_CHECKS = [
  "That the business name is a real shop or brand, not a placeholder.",
  "That the description matches what you intend to list here.",
  "That the ID or business document is legible and unedited.",
  "That the account behind the application is the one we are talking to.",
] as const;

export default function BecomeSellerPage() {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<FormSkeleton />}>
        <BecomeSellerView />
      </Suspense>
    </div>
  );
}

async function BecomeSellerView() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl space-y-10 py-6 text-center">
        <span className="inline-flex items-center rounded-full bg-emerald-tint px-4 py-1.5 text-xs font-semibold tracking-wider text-emerald uppercase">
          Start selling on Bechedaw
        </span>
        <div className="space-y-4">
          <h1 className="font-heading text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Your things have more stories to tell.
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600">
            Turn the things you no longer use into someone else&apos;s favourite find. Create an
            account, apply to sell, and start listing once our team approves you.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register?role=seller"
            className={cn(buttonVariants({ size: "lg" }), "h-12 gap-2 rounded-xl bg-emerald px-8 text-white hover:bg-emerald/90")}
          >
            Get started
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href="/login?redirectTo=/become-a-seller"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 rounded-xl px-8")}
          >
            Log in to apply
          </Link>
        </div>
        <div className="grid gap-5 pt-6 text-left sm:grid-cols-3">
          {[
            ["Create an account", "Sign up with your email in under a minute."],
            ["Apply to sell", "Tell us your shop name and submit a verification document."],
            ["List & earn", "Once approved, submit listings for review and reach buyers across Bangladesh."],
          ].map(([title, body], i) => (
            <div key={title} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200/80">
              <span className="grid size-9 place-items-center rounded-xl bg-[#e8f2ed] text-sm font-bold text-emerald">
                {i + 1}
              </span>
              <h2 className="mt-4 font-semibold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (user.role === "admin") {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Administrators cannot apply as sellers"
        description="Your account already moderates seller applications. Use the admin dashboard to review them."
        actionLabel="Open the admin dashboard"
        actionHref="/dashboard/admin/sellers"
      />
    );
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl bg-card p-8 text-center ring-1 ring-foreground/10">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-emerald-tint text-emerald">
          <BadgeCheck className="size-6" aria-hidden />
        </span>
        <h1 className="bc-h2 mt-5 font-bold text-ink">You are already an approved seller.</h1>
        <p className="bc-body mt-4 text-muted-foreground">
          Your storefront is live as <strong className="text-ink">{user.businessName || user.name}</strong>.
          Publish your next listing, or check how the last one performed.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard/seller/listings/create"
            className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
          >
            Create a listing
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href="/dashboard/seller"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
          >
            Seller dashboard
          </Link>
        </div>
      </div>
    );
  }

  // The status endpoint is the source of truth for the review note; the session
  // already carries `sellerStatus`, so a failed call degrades to "no note".
  const mine = await serverFetch<MyApplication>("/api/seller-applications/me", { auth: true });
  const application = mine?.application ?? null;
  const status = mine?.sellerStatus ?? user.sellerStatus;

  return (
    <>
      <div className="max-w-3xl">
        <h1 className="bc-h1 font-bold text-ink">
          Tell us who you are. Then start listing.
        </h1>
        <p className="bc-body mt-5 text-muted-foreground">
          This one form is the whole application. An administrator reads it and approves or returns
          it with a reason — and nothing you publish is visible to buyers until a moderator has
          passed the listing too.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
          {status === "pending" && application ? (
            <StatusNote
              tone="pending"
              icon={Clock}
              title="Your application is already under review"
              body="Submitting again replaces the one in the queue, so only do it if something here is wrong."
              meta={`Submitted ${formatDate(application.createdAt) || "recently"}`}
            />
          ) : null}

          {status === "rejected" && application ? (
            <StatusNote
              tone="rejected"
              icon={AlertTriangle}
              title="Your last application was not approved"
              body={application.reviewNote || "Update the details below and submit again — resubmitting is free."}
              meta={`Reviewed ${formatDate(application.reviewedAt) || "recently"}`}
            />
          ) : null}

          <h2 className="bc-h3 font-semibold text-ink">Seller application</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Everything here goes to the reviewer only. It is never shown on your storefront.
          </p>

          <div className="mt-6">
            <SellerApplicationForm
              name={user.name}
              email={user.email}
              defaultBusinessName={application?.businessName ?? user.businessName}
              defaultBusinessDescription={application?.businessDescription ?? user.businessDescription}
              defaultDocument={application?.nidOrDocument ?? ""}
            />
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <h2 className="bc-h3 font-semibold text-ink">What the reviewer looks at</h2>
            <ul className="mt-5 space-y-4">
              {REVIEW_CHECKS.map((check) => (
                <li key={check} className="flex gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-tint text-emerald">
                    <Check className="size-3" aria-hidden />
                  </span>
                  <p className="text-sm leading-relaxed text-muted-foreground">{check}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-nav p-6 text-white ring-1 ring-foreground/10">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-white">
              <Store className="size-5" aria-hidden />
            </span>
            <h2 className="bc-h3 mt-4 font-semibold text-white">What happens after you submit</h2>
            <ol className="mt-5 space-y-4">
              {[
                "Your account is marked as a seller with a pending application.",
                "An administrator approves it or returns it with a note you can read here.",
                "Once approved, creating listings unlocks and each one enters the moderation queue.",
              ].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-emerald">{`0${index + 1}`}</span>
                  <p className="text-sm leading-relaxed text-white/75">{step}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-white/60">
              Selling rules live in the{" "}
              <Link href="/terms" className="text-white underline underline-offset-4">
                terms
              </Link>
              . Read them once and there are no surprises later.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

function StatusNote({
  tone,
  icon: Icon,
  title,
  body,
  meta,
}: {
  tone: "pending" | "rejected";
  icon: typeof Clock;
  title: string;
  body: string;
  meta: string;
}) {
  return (
    <div
      className={cn(
        "mb-7 flex gap-3 rounded-2xl p-5 ring-1 ring-foreground/10",
        tone === "pending" ? "bg-amber-tint" : "bg-status-cancelled/10"
      )}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl bg-card ring-1 ring-foreground/10",
          tone === "pending" ? "text-amber-ink" : "text-status-cancelled"
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div>
        <p className="font-medium text-ink">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
        <p className="mt-1.5 text-xs text-muted-foreground">{meta}</p>
      </div>
    </div>
  );
}

function FormSkeleton() {
  return (
    <>
      <div className="max-w-3xl">
        <div className="bc-shimmer h-3 w-36 rounded-full bg-muted" />
        <div className="bc-shimmer mt-4 h-12 w-full max-w-2xl rounded-lg bg-muted" />
        <div className="bc-shimmer mt-4 h-4 w-full max-w-xl rounded-full bg-muted" />
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-6 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
          <div className="bc-shimmer h-4 w-44 rounded-full bg-muted" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
              <div className="bc-shimmer h-10 w-full rounded-lg bg-muted" />
            </div>
          ))}
        </div>
        <div className="space-y-5">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-3 rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
              <div className="bc-shimmer h-4 w-40 rounded-full bg-muted" />
              {[0, 1, 2].map((j) => (
                <div key={j} className="bc-shimmer h-3 w-full rounded-full bg-muted" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
