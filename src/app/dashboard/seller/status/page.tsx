import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/empty-state";
import { ApplicationStatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import {
  formatDate,
  type ApplicationStatus,
  type Role,
  type SellerApplication,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Seller application status",
  robots: { index: false, follow: false },
};

interface ApplicationState {
  application: SellerApplication | null;
  sellerStatus: ApplicationStatus | null;
  role: Role;
}

/**
 * The verification page a pending or rejected applicant lands on — and the
 * destination `requireApprovedSeller` sends them to. It deliberately does not
 * call that guard, or the redirect would loop back onto itself.
 */
export default function SellerStatusPage() {
  return (
    <Suspense fallback={<StatusSkeleton />}>
      <StatusView />
    </Suspense>
  );
}

async function StatusView() {
  // Layer two: a real session read, not just the cookie proxy.ts checked.
  const user = await requireUser("/dashboard/seller/status");

  // Approved sellers and administrators have no reason to sit here.
  if (user.role === "admin") redirect("/dashboard/admin");
  if (user.role === "seller" && user.sellerStatus === "approved") redirect("/dashboard/seller");

  const state = await serverFetch<ApplicationState>("/api/seller-applications/me", { auth: true });
  const application = state?.application ?? null;
  const status: ApplicationStatus = application?.status ?? "pending";

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Seller verification"
        title={titleFor(application)}
        description={descriptionFor(application)}
        action={
          application?.status === "rejected" ? (
            <Link
              href="/dashboard/user/become-seller"
              className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
            >
              Update and resubmit
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <Link
              href="/listings"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 gap-2")}
            >
              <Search className="size-4" aria-hidden />
              Browse listings
            </Link>
          )
        }
      />

      {!application ? (
        <EmptyState
          icon={ShieldCheck}
          title="No application on file"
          description="You have not applied to sell yet. Tell us what you sell and an administrator will review it — it usually takes less than a day."
          actionLabel="Apply to become a seller"
          actionHref="/dashboard/user/become-seller"
        />
      ) : (
        <>
          <section className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={cn(
                  "grid size-11 place-items-center rounded-xl",
                  application.status === "approved"
                    ? "bg-emerald-tint text-emerald"
                    : application.status === "rejected"
                      ? "bg-status-failed/12 text-status-failed"
                      : "bg-amber-tint text-amber-ink"
                )}
              >
                <StatusIcon status={status} />
              </span>
              <div className="min-w-0">
                <ApplicationStatusBadge status={status} />
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Submitted {formatDate(application.createdAt)}
                  {application.reviewedAt
                    ? ` · reviewed ${formatDate(application.reviewedAt)}`
                    : " · waiting for an administrator"}
                </p>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Detail label="Business name" value={application.businessName} />
              <Detail label="Reference" value={application.id} mono />
            </dl>

            <div className="mt-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                What you told us
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                {application.businessDescription}
              </p>
            </div>

            {application.status === "rejected" && application.reviewNote ? (
              <div className="mt-5 rounded-xl bg-status-failed/8 p-4 ring-1 ring-status-failed/20">
                <p className="flex items-center gap-2 text-sm font-semibold text-status-failed">
                  <XCircle className="size-4" aria-hidden />
                  Reviewer note
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {application.reviewNote}
                </p>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl bg-secondary/50 p-6 ring-1 ring-foreground/10">
            <h2 className="bc-h3 font-semibold text-ink">What happens next</h2>
            <ol className="mt-5 space-y-4">
              {TIMELINE.map((step, index) => (
                <TimelineStep
                  key={step.title}
                  index={index + 1}
                  title={step.title}
                  body={step.body}
                  done={isDone(index, status)}
                  current={isCurrent(index, status)}
                />
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}

const TIMELINE = [
  {
    title: "Application submitted",
    body: "Your business name, description and document are on file.",
  },
  {
    title: "Administrator review",
    body: "An administrator checks the document and decides whether the storefront is a fit. You get a notification either way.",
  },
  {
    title: "Decision",
    body: "Approved, the seller dashboard opens and you can post listings. Rejected, the reviewer note tells you what to change — you can resubmit as often as you need.",
  },
];

function isDone(index: number, status: ApplicationStatus): boolean {
  if (index === 0) return true;
  if (status === "approved") return true;
  return false;
}

function isCurrent(index: number, status: ApplicationStatus): boolean {
  if (index === 1) return status === "pending";
  if (index === 2) return status === "approved" || status === "rejected";
  return false;
}

function titleFor(application: SellerApplication | null): string {
  if (!application) return "Become a seller on Bechedaw.";
  if (application.status === "approved") return "You are approved.";
  if (application.status === "rejected") return "This application needs another look.";
  return "Your application is under review.";
}

function descriptionFor(application: SellerApplication | null): string {
  if (!application) {
    return "Selling is open to every member. Apply once, and the seller dashboard appears as soon as an administrator approves you.";
  }
  if (application.status === "approved") {
    return "Your storefront is live. Head to the seller dashboard to post listings and track sales.";
  }
  if (application.status === "rejected") {
    return "The reviewer left a note below. Update what they flagged and resubmit — there is no waiting period and no limit on attempts.";
  }
  return "Nothing else is needed from you right now. You can still buy, save items and leave reviews while you wait.";
}

function StatusIcon({ status }: { status: ApplicationStatus }) {
  if (status === "approved") return <BadgeCheck className="size-5" aria-hidden />;
  if (status === "rejected") return <XCircle className="size-5" aria-hidden />;
  return <Clock className="size-5" aria-hidden />;
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-xl bg-secondary/60 px-4 py-3 ring-1 ring-foreground/5">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "mt-1 truncate text-ink",
          mono ? "font-mono text-sm" : "font-heading text-lg font-bold"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function TimelineStep({
  index,
  title,
  body,
  done,
  current,
}: {
  index: number;
  title: string;
  body: string;
  done: boolean;
  current: boolean;
}) {
  return (
    <li className="flex gap-4">
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums",
          done
            ? "bg-emerald text-on-emerald"
            : current
              ? "bg-amber-tint text-amber-ink ring-1 ring-amber/30"
              : "bg-muted text-muted-foreground"
        )}
        aria-hidden
      >
        {index}
      </span>
      <div className="min-w-0">
        <p className={cn("font-medium", done || current ? "text-ink" : "text-muted-foreground")}>
          {title}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
      </div>
    </li>
  );
}

/** Only used when the API is unreachable — the shape mirrors the real card. */
function StatusSkeleton() {
  return (
    <div className="space-y-8">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-80 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-xl rounded-full bg-muted" />
      </div>
      <div className="bc-shimmer h-64 rounded-2xl bg-muted" />
      <div className="bc-shimmer h-52 rounded-2xl bg-muted" />
    </div>
  );
}
