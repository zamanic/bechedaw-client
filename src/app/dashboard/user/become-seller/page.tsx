import type { Metadata } from "next";
import { Suspense } from "react";
import { AlertTriangle, Clock } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/empty-state";
import { SellerApplicationForm } from "@/components/seller-application-form";
import { requireUser } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import { formatDate, type ApplicationStatus, type Role, type SellerApplication } from "@/lib/types";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Become a seller",
  robots: { index: false, follow: false },
};

interface ApplicationState {
  application: SellerApplication | null;
  sellerStatus: ApplicationStatus | null;
  role: Role;
}

export default function DashboardBecomeSellerPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <BecomeSellerView />
    </Suspense>
  );
}

async function BecomeSellerView() {
  const user = await requireUser("/dashboard/user/become-seller");

  // Returning `redirect()` keeps this component's type `Promise<never>`.
  if (user.role === "admin") return redirect("/dashboard/admin");
  if (user.sellerStatus === "approved") return redirect("/dashboard/seller");

  const state = await serverFetch<ApplicationState>("/api/seller-applications/me", { auth: true });
  const application = state?.application ?? null;
  const status = state?.sellerStatus ?? user.sellerStatus;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer dashboard"
        title="Become a seller."
        description="One form is the whole application. An administrator reviews it, and every listing you publish afterwards enters moderation before buyers can see it."
      />

      {!state ? (
        <EmptyState
          icon={AlertTriangle}
          title="We could not load your application"
          description="The Bechedaw service did not respond just now. Reload the page to try again — nothing you have entered is lost."
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
            {status === "pending" && application ? (
              <StatusNote
                tone="pending"
                title="Your application is already under review"
                body="Submitting again replaces the one in the queue, so only do it if something below is wrong."
                meta={`Submitted ${formatDate(application.createdAt) || "recently"}`}
              />
            ) : null}

            {status === "rejected" && application ? (
              <StatusNote
                tone="rejected"
                title="Your last application was not approved"
                body={
                  application.reviewNote ||
                  "Update the details below and submit again — resubmitting is free."
                }
                meta={`Reviewed ${formatDate(application.reviewedAt) || "recently"}`}
              />
            ) : null}

            <h2 className="bc-h3 font-semibold text-ink">Seller application</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Everything here goes to the reviewer only. It is never shown on your public storefront.
            </p>

            <div className="mt-6">
              <SellerApplicationForm
                name={user.name}
                email={user.email}
                defaultBusinessName={application?.businessName ?? user.businessName}
                defaultBusinessDescription={
                  application?.businessDescription ?? user.businessDescription
                }
                defaultDocument={application?.nidOrDocument ?? ""}
              />
            </div>
          </div>

          <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
            <div className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
              <h2 className="bc-h3 font-semibold text-ink">What happens next</h2>
              <ol className="mt-5 space-y-4">
                {[
                  "Your account becomes a seller with a pending application.",
                  "An administrator approves it, or returns it with a note you can read on your status page.",
                  "Once approved, creating listings unlocks and each one enters the moderation queue.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-mono text-xs font-semibold text-emerald">
                      {`0${index + 1}`}
                    </span>
                    <p className="text-sm leading-relaxed text-muted-foreground">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function StatusNote({
  tone,
  title,
  body,
  meta,
}: {
  tone: "pending" | "rejected";
  title: string;
  body: string;
  meta: string;
}) {
  const Icon = tone === "pending" ? Clock : AlertTriangle;
  const pending = tone === "pending";

  return (
    <div
      className={`mb-7 flex gap-3 rounded-2xl p-5 ring-1 ring-foreground/10 ${
        pending ? "bg-amber-tint" : "bg-status-cancelled/10"
      }`}
    >
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-xl bg-card ring-1 ring-foreground/10 ${
          pending ? "text-amber-ink" : "text-status-cancelled"
        }`}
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
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-60 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-2xl rounded-full bg-muted" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
          <div className="bc-shimmer h-4 w-44 rounded-full bg-muted" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
              <div className="bc-shimmer h-10 w-full rounded-lg bg-muted" />
            </div>
          ))}
        </div>
        <div className="bc-shimmer h-64 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
