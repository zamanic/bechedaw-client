import type { Metadata } from "next";
import { cache, Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Eye,
  HandCoins,
  MapPin,
  PackageSearch,
  ShieldCheck,
  Star,
  Store,
  Truck,
  type LucideIcon,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { ListingCard } from "@/components/listings/listing-card";
import { ListingDetailSkeleton } from "@/components/listings/listing-detail-skeleton";
import { ListingGallery } from "@/components/listings/listing-gallery";
import {
  LISTING_FROM_PARAM,
  parseListingFrom,
  type RawSearchParams,
} from "@/components/listings/listing-query";
import { WishlistButton } from "@/components/listings/wishlist-button";
import { ReportListing } from "@/components/listings/report-listing";
import { CompareButton } from "@/components/compare/compare-button";
import { ConditionBadge, ListingStatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getCurrentUser, getServerJwtToken } from "@/lib/auth-server";
import { API_URL, serverFetch } from "@/lib/server-api";
import {
  categoryTint,
  CONDITION_LABEL,
  formatBDT,
  formatDate,
  initials,
  type Listing,
  type ListingDetail,
  type Paginated,
  type WishlistItem,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface ListingDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawSearchParams>;
}

type ListingResult =
  | { ok: true; detail: ListingDetail }
  | { ok: false; notFound: boolean };

/**
 * Read one listing from the API. `cache` de-duplicates the request between
 * `generateMetadata` and the page body, and the result separates "no such
 * listing" (→ 404) from "API unreachable" (→ a recoverable empty state).
 *
 * The session token is attached when present so a seller previewing their own
 * pending listing sees it instead of a 404.
 */
const loadListing = cache(async (id: string): Promise<ListingResult> => {
  const headers = new Headers();
  try {
    const token = await getServerJwtToken();
    if (token) headers.set("authorization", `Bearer ${token}`);
  } catch {
    // A signed-out (or stalled) session read must not block a public listing.
  }

  try {
    const res = await fetch(`${API_URL}/api/listings/${encodeURIComponent(id)}`, {
      headers,
      cache: "no-store",
    });
    if (res.status === 404 || res.status === 400) return { ok: false, notFound: true };
    if (!res.ok) return { ok: false, notFound: false };
    const data = (await res.json()) as ListingDetail;
    if (!data?.listing) return { ok: false, notFound: true };
    return { ok: true, detail: data };
  } catch {
    return { ok: false, notFound: false };
  }
});

export async function generateMetadata({ params }: ListingDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await loadListing(id);
  // Metadata resolves before the shell is streamed, so raising 404 here is what
  // gives a missing listing a real HTTP 404 instead of a streamed 200.
  if (!result.ok) {
    if (result.notFound) notFound();
    return { title: "Listing unavailable" };
  }
  return {
    title: result.detail.listing.title,
    description: result.detail.listing.description.slice(0, 160),
  };
}

export default function ListingDetailPage({ params, searchParams }: ListingDetailPageProps) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<ListingDetailSkeleton />}>
        <ListingDetailView params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ListingDetailView({ params, searchParams }: ListingDetailPageProps) {
  const { id } = await params;
  const result = await loadListing(id);

  if (!result.ok) {
    if (result.notFound) notFound();
    return (
      <EmptyState
        icon={PackageSearch}
        title="We couldn't load this listing"
        description="The Bechedaw marketplace may be starting up. Please refresh in a moment, or head back and browse what else is available."
        actionLabel="Browse listings"
        actionHref="/listings"
      />
    );
  }

  const { listing, seller, rating, reviews } = result.detail;
  const viewer = await getCurrentUser();

  // Signed-in shoppers see the real saved state; signed-out visitors get `null`.
  const wishlist = viewer
    ? await serverFetch<{ data: WishlistItem[] }>("/api/users/wishlist", { auth: true })
    : null;
  const saved = Boolean(wishlist?.data.some((item) => item.id === listing.id));

  const related = listing.categorySlug
    ? await serverFetch<Paginated<Listing>>(
        `/api/listings?category=${encodeURIComponent(listing.categorySlug)}&pageSize=4`
      )
    : null;
  const moreInCategory = (related?.data ?? []).filter((item) => item.id !== listing.id).slice(0, 3);

  const raw = await searchParams;
  const from = parseListingFrom(raw[LISTING_FROM_PARAM]);
  const returnHref = from ?? "/listings";

  const isOwner = viewer?.id === listing.sellerId;
  const purchasable = listing.status === "active";
  const tint = categoryTint(listing.categoryName);
  const specs = Object.entries(listing.specs ?? {}).filter(([, value]) => Boolean(value));

  return (
    <>
      <Link
        href={returnHref}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-emerald"
      >
        <ArrowLeft className="size-4" aria-hidden /> {from ? "Back to results" : "Back to listings"}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-8">
          <ListingGallery
            images={listing.images}
            alt={listing.title}
            tint={tint}
            fallbackSrc={listing.images[1]}
          />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <ConditionBadge condition={listing.condition} />
              {listing.categoryName ? (
                <Link
                  href={`/listings?category=${encodeURIComponent(listing.categorySlug)}`}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink ring-1 ring-inset ring-foreground/10 transition hover:ring-foreground/25",
                    tint
                  )}
                >
                  {listing.categoryName}
                </Link>
              ) : null}
              {listing.isFeatured ? (
                <Badge className="rounded-full border-0 bg-amber text-on-amber">Featured</Badge>
              ) : null}
              {purchasable ? null : <ListingStatusBadge status={listing.status} />}
            </div>

            <h1 className="bc-h1 mt-4 font-bold text-ink">{listing.title}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden />
                {listing.location || "Bangladesh"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-4" aria-hidden />
                {listing.views.toLocaleString("en-US")} views
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden />
                Listed {formatDate(listing.createdAt)}
              </span>
              {rating.count > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <Stars value={rating.average} />
                  {rating.average.toFixed(1)} ({rating.count})
                </span>
              ) : (
                <span>No reviews yet</span>
              )}
            </div>
          </div>

          {seller ? <SellerCard seller={seller} /> : null}

          <section>
            <h2 className="bc-h3 font-semibold text-ink">About this item</h2>
            <p className="bc-body mt-3 whitespace-pre-line text-muted-foreground">
              {listing.description}
            </p>
          </section>

          {specs.length > 0 || listing.tags.length > 0 ? (
            <section>
              <h2 className="bc-h3 font-semibold text-ink">Details</h2>
              <dl className="mt-4 grid gap-px overflow-hidden rounded-xl bg-border sm:grid-cols-2">
                {specs.map(([label, value]) => (
                  <div key={label} className="bg-card p-4">
                    <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                    <dd className="mt-1 font-medium text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
              {listing.tags.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {listing.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/listings?q=${encodeURIComponent(tag)}`}
                      className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-emerald-tint hover:text-emerald"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}

          <section>
            <h2 className="bc-h3 font-semibold text-ink">
              Reviews{rating.count > 0 ? ` (${rating.count})` : ""}
            </h2>
            {reviews.length === 0 ? (
              <p className="bc-body mt-3 text-muted-foreground">
                No one has reviewed this listing yet. Reviews can only be left by
                buyers after an order is marked delivered.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
                    <div className="flex items-center justify-between gap-3">
                      <Stars value={review.rating} />
                      <span className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <p className="bc-body mt-2 text-muted-foreground">{review.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <p className="text-xs font-medium text-muted-foreground">Asking price</p>\n            <div className="mt-3 flex items-baseline gap-2">
              <span className="tnum font-heading text-3xl font-bold text-ink">
                {formatBDT(listing.price)}
              </span>
              <span className="text-sm text-muted-foreground">fixed</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              The seller sets the price; Bechedaw never lets a browser change it.
            </p>

            <Separator className="my-4" />

            <dl className="space-y-3 text-sm">
              <SummaryRow
                icon={Store}
                label="Condition"
                value={CONDITION_LABEL[listing.condition]}
              />
              <SummaryRow icon={MapPin} label="Location" value={listing.location || "Bangladesh"} />
              <SummaryRow
                icon={Star}
                label="Rating"
                value={rating.count > 0 ? `${rating.average.toFixed(1)} (${rating.count})` : "New listing"}
              />
            </dl>

            <div className="mt-5 space-y-3">
              {purchasable && !isOwner ? (
                <Link
                  href={`/checkout/${encodeURIComponent(listing.id)}`}
                  className={cn(buttonVariants({ size: "lg" }), "w-full bg-emerald text-white hover:bg-emerald/90")}
                >
                  Buy now
                </Link>
              ) : null}

              {isOwner ? (
                <>
                  <p className="rounded-xl bg-emerald-tint px-3 py-2 text-sm text-emerald">
                    This is your listing. Manage it from your seller dashboard.
                  </p>
                  <Link
                    href="/dashboard/seller/listings"
                    className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}
                  >
                    Manage listing
                  </Link>
                </>
              ) : (
                <>
                  <WishlistButton
                    listingId={listing.id}
                    initialSaved={saved}
                    signedIn={Boolean(viewer)}
                  />
                  <CompareButton
                    entry={{
                      id: listing.id,
                      title: listing.title,
                      image: listing.image,
                      price: listing.price,
                      condition: listing.condition,
                      categoryName: listing.categoryName,
                      location: listing.location,
                      sellerName: seller?.businessName || seller?.name || "",
                    }}
                  />
                </>
              )}

              {purchasable ? null : (
                <p className="rounded-xl bg-muted px-3 py-2 text-sm text-muted-foreground">
                  This listing is no longer available to buy.
                </p>
              )}
            </div>

            {!isOwner ? <ReportListing listingId={listing.id} signedIn={Boolean(viewer)} /> : null}

            <ul className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm text-muted-foreground">
              <TrustRow icon={ShieldCheck} text="Moderated listing, checked before it went live" />
              <TrustRow icon={Truck} text="Delivery arranged directly with the seller" />
              <TrustRow icon={HandCoins} text="Card, bKash and Nagad via SSLCOMMERZ" />
            </ul>
          </div>
        </aside>
      </div>

      {moreInCategory.length > 0 ? (
        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="bc-h2 font-bold text-ink">You might also like</h2>
            </div>
            <Link
              href={`/listings?category=${encodeURIComponent(listing.categorySlug)}`}
              className={cn(buttonVariants({ variant: "outline" }), "gap-2")}
            >
              See all {listing.categoryName}
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {moreInCategory.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}

function SellerCard({ seller }: { seller: NonNullable<ListingDetail["seller"]> }) {
  return (
    <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-nav text-sm font-semibold text-cta-ink">
          {seller.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={seller.image} alt="" className="h-full w-full object-cover" />
          ) : (
            initials(seller.name)
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-base font-semibold text-ink">
            {seller.businessName || seller.name}
          </p>
          <p className="text-sm text-muted-foreground">
            Member since {formatDate(seller.memberSince)}
          </p>
        </div>
        {seller.verified ? (
          <Badge className="rounded-full border-0 bg-emerald text-on-emerald">
            <BadgeCheck className="size-3" /> Verified seller
          </Badge>
        ) : (
          <Badge variant="outline" className="rounded-full">
            Seller
          </Badge>
        )}
      </div>
      <p className="bc-body mt-3 text-muted-foreground">
        Contact details are shared once an order is placed, so both sides can agree
        on handover or delivery.
      </p>
      <div className="mt-3">
        <Link
          href={`/sellers/${encodeURIComponent(seller.id)}`}
          className="text-sm font-medium text-emerald hover:underline"
        >
          Visit {seller.businessName || seller.name}&apos;s storefront
        </Link>
      </div>
    </div>
  );
}

function Stars({ value, className }: { value: number; className?: string }) {
  const rounded = Math.round(value);
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`${value.toFixed(1)} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((step) => (
        <Star
          key={step}
          aria-hidden
          className={cn(
            "size-3.5",
            step <= rounded ? "fill-amber-ink text-amber-ink" : "text-muted-foreground/40"
          )}
        />
      ))}
    </span>
  );
}

function SummaryRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-4" aria-hidden />
        {label}
      </dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

function TrustRow({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <li className="flex items-start gap-2">
      <Icon className="mt-0.5 size-4 shrink-0 text-emerald" aria-hidden />
      <span>{text}</span>
    </li>
  );
}
