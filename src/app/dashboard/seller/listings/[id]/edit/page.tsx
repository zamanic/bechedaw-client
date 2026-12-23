import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, ArrowLeft, FileWarning, Info } from "lucide-react";

import { ListingForm, type ListingFormInitial } from "@/components/dashboard/listing-form";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/empty-state";
import { ListingStatusBadge } from "@/components/status-badge";
import { requireApprovedSeller } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import type { Category, ListingDetail } from "@/lib/types";

export const metadata: Metadata = {
  title: "Edit listing",
  robots: { index: false, follow: false },
};

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<EditListingSkeleton />}>
      <EditListing params={params} />
    </Suspense>
  );
}

async function EditListing({ params }: { params: Promise<{ id: string }> }) {
  await requireApprovedSeller();
  const { id } = await params;

  // `GET /api/listings/:id` re-verifies an optional bearer, so the owner may
  // open their own listing even while it is still pending or rejected.
  const [detail, categories] = await Promise.all([
    serverFetch<ListingDetail>(`/api/listings/${encodeURIComponent(id)}`, { auth: true }),
    serverFetch<{ data: Category[] }>("/api/categories"),
  ]);

  const listing = detail?.listing ?? null;

  if (!listing) {
    return (
      <div className="space-y-6">
        <BackToListings />
        <EmptyState
          icon={FileWarning}
          title="We could not load this listing"
          description="Either the link is out of date or this item is not yours to edit. Open My Listings to find it again."
          actionLabel="Back to my listings"
          actionHref="/dashboard/seller/listings"
        />
      </div>
    );
  }

  const initial: ListingFormInitial = {
    title: listing.title,
    description: listing.description,
    images: listing.images.length > 0 ? listing.images : listing.image ? [listing.image] : [],
    price: listing.price,
    categoryId: listing.categoryId,
    condition: listing.condition,
    location: listing.location,
    tags: listing.tags,
    specs: listing.specs,
  };

  const options = (categories?.data ?? []).map((category) => ({
    id: category.id,
    name: category.name,
  }));

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <BackToListings />

        <DashboardPageHeader
          eyebrow="Edit listing"
          title={listing.title}
          description="Saving sends the listing back through moderation: an administrator approves it again before buyers can see it."
          action={<ListingStatusBadge status={listing.status} />}
        />
      </div>

      {listing.status === "rejected" && listing.rejectionReason ? (
        <p className="flex items-start gap-3 rounded-2xl bg-status-failed/10 p-4 text-sm leading-relaxed text-status-failed ring-1 ring-status-failed/20">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <span className="font-semibold">This listing was rejected: </span>
            {listing.rejectionReason}
          </span>
        </p>
      ) : null}

      {listing.status === "pending" ? (
        <p className="flex items-start gap-3 rounded-2xl bg-status-pending/10 p-4 text-sm leading-relaxed text-status-pending ring-1 ring-status-pending/20">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>This listing is in the review queue. Saving any change restarts that review.</span>
        </p>
      ) : null}

      {categories === null ? (
        <EmptyState
          icon={FileWarning}
          title="We could not load the categories"
          description="The edit form needs the category list before it can save anything. Reload the page and try again."
          actionLabel="Back to my listings"
          actionHref="/dashboard/seller/listings"
        />
      ) : (
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <ListingForm
              mode="edit"
              listingId={listing.id}
              categories={options}
              initial={initial}
            />
          </div>

          <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
            <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <h2 className="font-heading font-semibold text-ink">Price changes</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                A lower price notifies everyone who has the item on their wishlist. Once an order
                is confirmed or shipped the price is locked — drop it after those orders finish.
              </p>
            </section>

            <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
              <h2 className="font-heading font-semibold text-ink">Removing instead?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Use Remove on My Listings. A listing with order history is withdrawn rather than
                erased, so buyers keep their records.
              </p>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}

function BackToListings() {
  return (
    <Link
      href="/dashboard/seller/listings"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
    >
      <ArrowLeft className="size-4" aria-hidden />
      My listings
    </Link>
  );
}

function EditListingSkeleton() {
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
        <div className="bc-shimmer h-72 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
