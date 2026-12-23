import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, BadgeCheck, Camera, FileWarning, ShieldCheck } from "lucide-react";

import { ListingForm } from "@/components/dashboard/listing-form";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/empty-state";
import { requireApprovedSeller } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "Create a listing",
  robots: { index: false, follow: false },
};

const GUIDELINES = [
  {
    icon: Camera,
    title: "Photograph the actual item",
    body: "Stock photos get listings rejected. Shoot in daylight against a plain background.",
  },
  {
    icon: FileWarning,
    title: "Say what is wrong with it",
    body: "Scratches, missing parts, battery health — a buyer who is not surprised leaves a better review.",
  },
  {
    icon: ShieldCheck,
    title: "Price it honestly",
    body: "Prices are locked once an order is confirmed, so the number you save here is the number you are paid.",
  },
  {
    icon: BadgeCheck,
    title: "Expect the queue",
    body: "Every listing is reviewed by a person before it appears in Browse. Rejections always come with a reason.",
  },
] as const;

export default function CreateListingPage() {
  return (
    <Suspense fallback={<CreateListingSkeleton />}>
      <CreateListing />
    </Suspense>
  );
}

async function CreateListing() {
  await requireApprovedSeller();
  const categories = await serverFetch<{ data: Category[] }>("/api/categories");

  const options = (categories?.data ?? []).map((category) => ({
    id: category.id,
    name: category.name,
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          My listings
        </Link>

        <DashboardPageHeader
          eyebrow="New listing"
          title="Describe the item."
          description="Everything a buyer needs to decide is on this page. Save it and it joins the moderation queue — you are notified the moment it is approved or sent back."
        />
      </div>

      {categories === null ? (
        <EmptyState
          icon={FileWarning}
          title="We could not load the categories"
          description="The listing form needs the category list before it can save anything. Reload the page and try again."
          actionLabel="Back to my listings"
          actionHref="/dashboard/seller/listings"
        />
      ) : (
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <ListingForm mode="create" categories={options} />
          </div>

          <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
            <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <h2 className="font-heading font-semibold text-ink">Before you publish</h2>
              <ul className="mt-4 space-y-4">
                {GUIDELINES.map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-tint text-emerald">
                      <item.icon className="size-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <p className="rounded-2xl bg-secondary/50 p-4 text-xs leading-relaxed text-muted-foreground ring-1 ring-foreground/10">
              The amount a buyer pays is read from our database at checkout, never from the
              browser — so nothing on this form can be tampered with after it is saved.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

function CreateListingSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-4 border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-28 rounded-full bg-muted" />
        <div className="bc-shimmer h-8 w-64 rounded-lg bg-muted" />
      </div>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <div className="bc-shimmer h-64 rounded-2xl bg-muted" />
          <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
        </div>
        <div className="bc-shimmer h-80 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
