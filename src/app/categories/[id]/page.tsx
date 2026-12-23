import type { Metadata } from "next";
import Link from "next/link";
import { cache, Suspense } from "react";
import { ArrowLeft, ArrowRight, PackageSearch } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { ListingGrid, ListingGridSkeleton } from "@/components/listings/listing-grid";
import { ListingImage } from "@/components/listings/listing-image";
import { buttonVariants } from "@/components/ui/button";
import { categoryTileImage } from "@/lib/images";
import { API_URL, serverFetch } from "@/lib/server-api";
import { categoryTint, type Category, type Listing, type Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CategoryPageProps {
  params: Promise<{ id: string }>;
}

type CategoryResult = { ok: true; category: Category } | { ok: false; notFound: boolean };

/**
 * The API accepts a category slug or an ObjectId here, so `/categories/vehicles`
 * and `/categories/<objectid>` both resolve. The loader is cached per request
 * and tracked through `generateMetadata`, which is what gives a missing category
 * a real HTTP 404 instead of a streamed 200.
 */
const loadCategory = cache(async (id: string): Promise<CategoryResult> => {
  try {
    const res = await fetch(`${API_URL}/api/categories/${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    if (res.status === 404 || res.status === 400) return { ok: false, notFound: true };
    if (!res.ok) return { ok: false, notFound: false };
    const data = (await res.json()) as { category?: Category };
    if (!data?.category) return { ok: false, notFound: true };
    return { ok: true, category: data.category };
  } catch {
    return { ok: false, notFound: false };
  }
});

/** Listings in one category — 9 newest, the rest live on the browse page. */
const CATEGORY_PAGE_SIZE = 9;

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await loadCategory(id);
  if (!result.ok) {
    if (result.notFound) return { title: "Category not found" };
    return { title: "Category unavailable" };
  }

  const { name, description, listingCount } = result.category;
  return {
    title: `${name} — ${listingCount} live ${listingCount === 1 ? "listing" : "listings"}`,
    description:
      description ||
      `Pre-owned ${name.toLowerCase()} listed by verified sellers on Bechedaw, with prices in BDT and moderated listings you can buy with confidence.`,
  };
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <div className="bc-shell bc-section">
      <Suspense fallback={<CategorySkeleton />}>
        <CategoryView params={params} />
      </Suspense>
    </div>
  );
}

async function CategoryView({ params }: CategoryPageProps) {
  const { id } = await params;
  const result = await loadCategory(id);

  if (!result.ok) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={result.notFound ? "That category doesn't exist" : "We couldn't load this category"}
        description={
          result.notFound
            ? "It may have been renamed or closed by an administrator. Every open category is listed on the categories page."
            : "The marketplace service did not answer in time. Please try again in a moment, or browse everything that is listed right now."
        }
        actionLabel="See all categories"
        actionHref="/categories"
      />
    );
  }

  const { category } = result;
  const slug = category.slug || category.id;

  const [listingPage, allCategories] = await Promise.all([
    serverFetch<Paginated<Listing>>(
      `/api/listings?category=${encodeURIComponent(slug)}&sort=newest&pageSize=${CATEGORY_PAGE_SIZE}`
    ),
    serverFetch<{ data: Category[] }>("/api/categories"),
  ]);

  const listings = listingPage?.data ?? [];
  const total = listingPage?.pagination.totalItems ?? category.listingCount;
  const browseHref = `/listings?category=${encodeURIComponent(slug)}`;
  const siblings = (allCategories?.data ?? []).filter((item) => item.slug !== slug).slice(0, 5);
  const fallback = categoryTileImage(category.name);

  return (
    <div>
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-emerald"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All categories
      </Link>

      <header className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
        <div>
          <p className="bc-eyebrow">Category</p>
          <h1 className="bc-h1 mt-3 font-bold text-ink">{category.name}</h1>
          <p className="bc-body mt-4 max-w-2xl text-muted-foreground">
            {category.description ||
              `Every ${category.name.toLowerCase()} listing below passed Bechedaw moderation before it went live.`}
          </p>

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Live listings</dt>
              <dd className="tnum font-heading text-xl font-bold text-ink">{total}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Buyer protection</dt>
              <dd className="text-sm font-semibold text-emerald">Payment held until confirmed</dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href={browseHref} className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}>
              Filter and sort this category
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/listings"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
            >
              Browse everything
            </Link>
          </div>
        </div>

        <div
          className={cn(
            "relative aspect-[4/3] w-full overflow-hidden rounded-2xl ring-1 ring-foreground/10",
            categoryTint(category.name)
          )}
        >
          <ListingImage
            src={category.image || fallback}
            alt={category.name}
            priority
            fallbackSrc={fallback}
          />
        </div>
      </header>

      <section className="mt-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="bc-h2 font-bold text-ink">Newest in {category.name}</h2>
            <p className="bc-body mt-2 text-muted-foreground">
              The nine most recent additions. Use the browse page for price, condition and city
              filters across all {total} {total === 1 ? "listing" : "listings"}.
            </p>
          </div>
          <Link
            href={browseHref}
            className={cn(buttonVariants({ variant: "outline" }), "shrink-0 gap-2")}
          >
            See all {total}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-8">
          {listings.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title={`Nothing is listed in ${category.name} yet`}
              description="Approved sellers publish here as soon as their listings clear moderation. Try another category, or set up a seller account and be the first."
              actionLabel="Browse all listings"
              actionHref="/listings"
            />
          ) : (
            <ListingGrid items={listings} fromHref={browseHref} />
          )}
        </div>
      </section>

      {siblings.length > 0 ? (
        <section className="mt-16 border-t border-border/70 pt-10">
          <h2 className="bc-h3 font-semibold text-ink">Other categories</h2>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {siblings.map((sibling) => (
              <li key={sibling.id}>
                <Link
                  href={`/categories/${sibling.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium text-ink ring-1 ring-foreground/10 transition-colors hover:bg-emerald-tint hover:text-emerald hover:ring-emerald/25"
                >
                  {sibling.name}
                  <span className="tnum text-xs text-muted-foreground">
                    {sibling.listingCount}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/** Matches the real layout: breadcrumb, hero split, then the listing grid. */
function CategorySkeleton() {
  return (
    <div>
      <div className="bc-shimmer h-4 w-32 rounded-full bg-muted" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
        <div className="space-y-4">
          <div className="bc-shimmer h-3 w-24 rounded-full bg-muted" />
          <div className="bc-shimmer h-10 w-2/3 rounded-lg bg-muted" />
          <div className="bc-shimmer h-4 w-full rounded-md bg-muted" />
          <div className="bc-shimmer h-4 w-4/5 rounded-md bg-muted" />
          <div className="flex gap-3 pt-2">
            <div className="bc-shimmer h-11 w-56 rounded-lg bg-muted" />
            <div className="bc-shimmer h-11 w-40 rounded-lg bg-muted" />
          </div>
        </div>
        <div className="bc-shimmer aspect-[4/3] w-full rounded-2xl bg-muted" />
      </div>
      <div className="mt-14">
        <div className="bc-shimmer h-8 w-64 rounded-lg bg-muted" />
        <div className="mt-8">
          <ListingGridSkeleton count={6} />
        </div>
      </div>
    </div>
  );
}
