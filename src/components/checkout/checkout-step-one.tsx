import Link from "next/link";
import { ArrowLeft, PackageSearch, ShieldCheck, ShoppingBag } from "lucide-react";

import { CheckoutForm } from "@/components/checkout/checkout-form";
import { EmptyState } from "@/components/empty-state";
import { ListingImage } from "@/components/listings/listing-image";
import { requireUser } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import { formatBDT, type ListingDetail } from "@/lib/types";

/** Shared live-style Step 1 checkout view used by `/checkout` and `/checkout/[listingId]`. */
export async function CheckoutStepOne({ listingId }: { listingId: string }) {
  const user = await requireUser(`/checkout/${encodeURIComponent(listingId)}`);

  const detail = await serverFetch<ListingDetail>(
    `/api/listings/${encodeURIComponent(listingId)}`,
    { auth: true }
  );
  const listing = detail?.listing ?? null;

  if (!listing) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="We could not load that listing"
        description="It may have been sold or taken down since you opened it. Browse the marketplace for something similar."
        actionLabel="Browse listings"
        actionHref="/browse"
      />
    );
  }

  if (listing.sellerId === user.id) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="This is your own listing"
        description="You cannot buy your own item. Manage it from your seller dashboard, or find another listing."
        actionLabel="Manage my listings"
        actionHref="/dashboard/seller?tab=listings"
      />
    );
  }

  if (listing.status !== "active") {
    return (
      <EmptyState
        icon={PackageSearch}
        title="This listing is no longer available"
        description="It has been sold, is under review, or was withdrawn by the seller. Browse the marketplace for something similar."
        actionLabel="Browse listings"
        actionHref="/browse"
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Link
        href={`/listings/${listing.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-emerald"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to item
      </Link>

      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-emerald uppercase">Checkout</p>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Almost there! Where should your find go?
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <section className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80 sm:p-7">
          <CheckoutForm
            listingId={listing.id}
            defaultName={user.name}
            defaultAddress={user.address}
            defaultPhone={user.phone}
          />
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/80">
            <h2 className="font-heading font-semibold text-slate-900">Order summary</h2>

            <div className="mt-4 flex items-center gap-4">
              <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <ListingImage src={listing.image} alt={listing.title} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900">{listing.title}</p>
                <p className="mt-1 text-xs capitalize text-slate-500">{listing.condition}</p>
              </div>
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-slate-100 pt-4">
              <span className="text-sm font-medium text-slate-700">Total</span>
              <span className="font-heading text-xl font-bold text-emerald tabular-nums">
                {formatBDT(listing.price)}
              </span>
            </div>
          </div>

          <p className="flex items-start gap-2 rounded-2xl bg-[#e8f2ed] px-4 py-3 text-xs leading-relaxed text-emerald-900">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
            Secure payment via Stripe. Price is verified from the listing record on our server.
          </p>
        </aside>
      </div>
    </div>
  );
}
