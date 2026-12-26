import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  HeartHandshake,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  ListChecks,
  Star,
  UserPlus,
} from "lucide-react";

import { MotionFade } from "@/components/home/motion-primitives";
import { ListingImage } from "@/components/listings/listing-image";
import { CTA_IMAGE, categoryTileImage } from "@/lib/images";
import { serverFetch } from "@/lib/server-api";
import { categorySlug, categoryTint, type Category } from "@/lib/types";
import { cn } from "@/lib/utils";

const FALLBACK_CATEGORIES = [
  "Electronics",
  "Furniture",
  "Vehicles",
  "Books",
  "Fashion",
  "Home Appliances",
  "Mobiles",
  "Sports",
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold tracking-[0.18em] text-emerald uppercase">{children}</p>
  );
}

/* How Bechedaw.com Works — four spec steps with icons and Framer Motion */
const STEPS = [
  {
    icon: UserPlus,
    title: "Create your account",
    body: "Register in seconds as a Buyer, or sign up to become a Seller.",
  },
  {
    icon: ShoppingBag,
    title: "List or browse listings",
    body: "List your product once approved, or browse pre-loved listings nearby.",
  },
  {
    icon: CreditCard,
    title: "Complete a secure transaction",
    body: "Pay securely by card with server-verified checkout and a digital receipt.",
  },
  {
    icon: PackageCheck,
    title: "Receive & leave a review",
    body: "Receive your product and leave a review to help the community grow.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 border-t border-border/70 py-16 lg:py-20">
      <div className="bc-shell">
        <MotionFade className="text-center">
          <Eyebrow>How Bechedaw.com works</Eyebrow>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Good things go around
          </h2>
        </MotionFade>

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <MotionFade
                delay={index * 0.08}
                className="h-full rounded-2xl bg-card p-6 ring-1 ring-foreground/10 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald/30"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-[#e8f2ed] text-emerald">
                    <step.icon className="size-6" strokeWidth={2} aria-hidden />
                  </span>
                  <span className="grid size-7 place-items-center rounded-full bg-emerald/10 text-xs font-bold text-emerald">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </MotionFade>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Explore by category — real categories and live listing counts */
export async function PopularCategories() {
  const data = await serverFetch<{ data: Category[] }>("/api/categories");
  const categories = (data?.data ?? []).filter((c) => c.isActive !== false).slice(0, 8);
  const tiles = categories.length
    ? categories.map((c) => ({ name: c.name, slug: c.slug, count: c.listingCount }))
    : FALLBACK_CATEGORIES.map((name) => ({ name, slug: categorySlug(name), count: null as number | null }));

  return (
    <section id="categories" className="scroll-mt-24 bg-[#f4f9f6] py-16 lg:py-20">
      <div className="bc-shell">
        <MotionFade className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Something for everyone</Eyebrow>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Explore by category
            </h2>
          </div>
          <Link href="/browse" className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline">
            Browse all
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </MotionFade>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {tiles.map((tile, index) => (
            <MotionFade key={tile.slug} delay={(index % 4) * 0.06} className="h-full">
              <Link
                href={`/categories/${tile.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-foreground/10 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald/40"
              >
                <div className={cn("relative aspect-[4/3] w-full overflow-hidden", categoryTint(tile.name))}>
                  <ListingImage src={categoryTileImage(tile.name)} alt={`${tile.name} listings`} />
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <div>
                    <p className="font-semibold text-ink group-hover:text-emerald">{tile.name}</p>
                    {tile.count !== null ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">{tile.count} listings</p>
                    ) : null}
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground group-hover:text-emerald" aria-hidden />
                </div>
              </Link>
            </MotionFade>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Trust section */
const TRUST_POINTS = [
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    body: "Every seller application is reviewed by our team before they can list.",
  },
  {
    icon: ListChecks,
    title: "Moderated listings",
    body: "Listings are checked for genuine items and honest descriptions.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    body: "Pay securely by card with server-verified checkout and receipts.",
  },
  {
    icon: Star,
    title: "Community reviews",
    body: "Real buyers leave ratings so good sellers stand out.",
  },
  {
    icon: Sparkles,
    title: "AI shopping assistant",
    body: "Ask Bechedaw Assistant for real listings matched to your budget and area.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-16 lg:py-20">
      <div className="bc-shell">
        <MotionFade className="max-w-2xl">
          <Eyebrow>Why choose Bechedaw.com?</Eyebrow>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            More than a marketplace. A community.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Built around trust, fair dealing and great second-hand finds across Bangladesh.
          </p>
        </MotionFade>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {TRUST_POINTS.map((point, index) => (
            <MotionFade key={point.title} delay={index * 0.06} className="h-full">
              <div className="h-full rounded-2xl bg-card p-6 ring-1 ring-foreground/10 transition hover:-translate-y-1 hover:shadow-md hover:ring-emerald/30">
                <span className="grid size-10 place-items-center rounded-xl bg-emerald-tint text-emerald">
                  <point.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold text-ink">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{point.body}</p>
              </div>
            </MotionFade>
          ))}
        </div>
      </div>
    </section>
  );
}

export interface TestimonialItem {
  id: string;
  rating: number;
  comment: string;
  buyerName: string;
}

export function Testimonials({ items }: { items: TestimonialItem[] }) {
  if (items.length === 0) return null;

  return (
    <section className="bg-[#f4f9f6] py-16 lg:py-20">
      <div className="bc-shell">
        <MotionFade className="text-center">
          <Eyebrow>Kind words, good finds</Eyebrow>
          <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Loved by the community
          </h2>
        </MotionFade>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {items.slice(0, 3).map((item, index) => (
            <MotionFade key={item.id} delay={index * 0.08} className="h-full">
              <figure className="flex h-full flex-col rounded-2xl bg-white p-6 ring-1 ring-foreground/10">
                <div className="flex items-center gap-1 text-amber-ink" aria-label={`${item.rating} stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn("size-4", i < item.rating ? "fill-current" : "opacity-25")}
                      aria-hidden
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                  &ldquo;{item.comment}&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-2 text-sm font-semibold text-ink">
                  <ShieldCheck className="size-4 text-emerald" aria-hidden />
                  {item.buyerName}
                </figcaption>
              </figure>
            </MotionFade>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="py-16">
      <div className="bc-shell">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#0c3f3b] px-7 py-14 text-white sm:px-12">
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center opacity-15"
            style={{ backgroundImage: `url(${CTA_IMAGE})` }}
          />
          <MotionFade className="relative max-w-xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-emerald-200 uppercase">
              Ready for a fresh start?
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Your things have more stories to tell.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
              Pass them on to someone who will love them next — and clear a little space at home.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/become-a-seller"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-amber px-6 text-sm font-semibold text-on-amber transition hover:bg-amber/90"
              >
                Start Selling
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/browse"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/25 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Search className="size-4" aria-hidden />
                Explore Listings
              </Link>
            </div>
          </MotionFade>
          <HeartHandshake
            className="pointer-events-none absolute -right-6 -bottom-6 hidden size-40 text-white/10 lg:block"
            aria-hidden
          />
        </div>
      </div>
    </section>
  );
}
