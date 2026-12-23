import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Heart, MapPin, TrendingDown } from "lucide-react";

import { WishlistRemove } from "@/components/dashboard/wishlist-remove";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/empty-state";
import { ListingImage } from "@/components/listings/listing-image";
import { ConditionBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/guards";
import { serverFetch } from "@/lib/server-api";
import { categoryTint, formatBDT, type WishlistItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Wishlist",
  robots: { index: false, follow: false },
};

export default function BuyerWishlistPage() {
  return (
    <Suspense fallback={<WishlistSkeleton />}>
      <WishlistView />
    </Suspense>
  );
}

async function WishlistView() {
  await requireUser("/dashboard/user/wishlist");

  const result = await serverFetch<{ data: WishlistItem[] }>("/api/users/wishlist", { auth: true });
  const items = result?.data ?? [];
  const drops = items.filter((item) => item.priceDrop).length;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer dashboard"
        title="Your wishlist."
        description={
          items.length === 0
            ? "Everything you save shows up here with the price you saved it at — so a drop is never a surprise."
            : drops > 0
              ? `${items.length} saved item${items.length === 1 ? "" : "s"}, and ${drops} of them ${drops === 1 ? "has" : "have"} dropped in price since you saved them.`
              : `${items.length} saved item${items.length === 1 ? "" : "s"}. We check the price every time you open this page.`
        }
      />

      {!result ? (
        <EmptyState
          icon={Heart}
          title="We could not load your wishlist"
          description="The Bechedaw service did not respond just now. Your saved items are still stored — reload the page to try again."
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet"
          description="Tap the heart on any listing and it lands here. We will flag it the moment the seller lowers the price."
          actionLabel="Explore listings"
          actionHref="/listings"
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="h-full">
              <article className="bc-card-hover flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
                <Link
                  href={`/listings/${item.id}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden"
                  aria-label={`View ${item.title}`}
                >
                  <div className={cn("h-full w-full", categoryTint(item.categoryName))}>
                    <ListingImage src={item.image} alt={item.title} />
                  </div>
                  <span className="absolute left-3 top-3">
                    <ConditionBadge condition={item.condition} className="shadow-sm" />
                  </span>
                  {item.priceDrop ? (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald px-2.5 py-1 text-[11px] font-semibold text-on-emerald shadow-sm">
                      <TrendingDown className="size-3" aria-hidden />
                      Price dropped
                    </span>
                  ) : null}
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-medium text-emerald">
                    {item.categoryName || "Uncategorised"}
                  </p>
                  <h3 className="bc-h3 mt-1 line-clamp-2 font-semibold text-ink">
                    <Link href={`/listings/${item.id}`} className="hover:underline">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden />
                    {item.location || "Bangladesh"}
                  </p>

                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                        {item.priceDrop ? "Now" : "Price"}
                      </p>
                      <p className="tnum font-heading text-xl font-bold text-ink">
                        {formatBDT(item.price)}
                      </p>
                      {item.priceDrop ? (
                        <p className="tnum text-xs text-muted-foreground line-through">
                          {formatBDT(item.savedPrice)}
                        </p>
                      ) : null}
                    </div>
                    {item.priceDrop ? (
                      <p className="tnum rounded-full bg-emerald-tint px-2.5 py-1 text-xs font-semibold text-emerald">
                        Save {formatBDT(item.dropAmount)}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-auto flex items-center gap-2 pt-4">
                    <Link
                      href={`/listings/${item.id}`}
                      className="inline-flex h-8 flex-1 items-center justify-center rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
                    >
                      View details
                    </Link>
                    <WishlistRemove listingId={item.id} title={item.title} className="h-8" />
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function WishlistSkeleton() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-52 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-xl rounded-full bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bc-shimmer h-80 rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
