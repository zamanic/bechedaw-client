"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CreditCard,
  ListChecks,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserPlus,
} from "lucide-react";

import { ListingImage } from "@/components/listings/listing-image";
import { buttonVariants } from "@/components/ui/button";
import { CTA_IMAGE, categoryTileImage } from "@/lib/images";
import { gridItem, gridParent, viewportOnce } from "@/lib/motion/variants";
import { categorySlug, categoryTint } from "@/lib/types";
import { cn } from "@/lib/utils";

import { Reveal, SectionHeading } from "./reveal";

const CATEGORY_NAMES = [
  "Electronics",
  "Furniture",
  "Vehicles",
  "Books",
  "Fashion",
  "Home Appliances",
] as const;

/* ------------------------------------------------------------------ */
/* How Bechedaw works — the four steps (Assignment 10 §Home 3)         */
/* ------------------------------------------------------------------ */

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your account",
    body: "Register in seconds as a Buyer, or choose Sell to start a seller application that an admin reviews.",
  },
  {
    icon: Store,
    title: "List a product or browse",
    body: "Approved sellers publish listings that enter a moderation queue; buyers search, filter and compare across categories.",
  },
  {
    icon: CreditCard,
    title: "Complete a secure payment",
    body: "Check out with card via Stripe or bKash via SSLCommerz. The amount is always read from our database, never the browser.",
  },
  {
    icon: PackageCheck,
    title: "Receive it and leave a review",
    body: "Track the order from placed to delivered, then rate the seller once — reviews build the community trust score.",
  },
] as const;

export function HowItWorks() {
  const reduce = useReducedMotion();

  return (
    <section id="how-it-works" className="bc-section scroll-mt-24 border-t border-border/70">
      <div className="bc-shell">
        <SectionHeading
          eyebrow="How Bechedaw works"
          title="Four steps from listing to a five-star review."
          description="No more chaotic buy-and-sell groups. One verified, moderated and trackable path for every item that changes hands."
        />

        <motion.ol
          variants={reduce ? undefined : gridParent}
          initial={reduce ? undefined : "hidden"}
          whileInView={reduce ? undefined : "show"}
          viewport={viewportOnce}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {STEPS.map((step, index) => (
            <motion.li
              key={step.title}
              variants={reduce ? undefined : gridItem}
              className="bc-card-hover relative h-full rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
            >
              <span className="font-mono text-xs font-semibold tracking-widest text-amber-ink">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mt-4 flex size-11 items-center justify-center rounded-xl bg-emerald-tint text-emerald">
                <step.icon className="size-5" aria-hidden />
              </span>
              <h3 className="bc-h3 mt-4 font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Popular categories (Assignment 10 §Home 4 · Section 1)              */
/* ------------------------------------------------------------------ */

export function PopularCategories() {
  const reduce = useReducedMotion();

  return (
    <section id="categories" className="bc-section scroll-mt-24 bg-secondary/40">
      <div className="bc-shell">
        <SectionHeading
          eyebrow="Popular categories"
          title="Find exactly what you came for."
          description="Six curated categories, each moderated so a listing is what it says it is. Pick one to open Browse Listings already filtered."
          action={
            <Link href="/categories" className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
              All categories
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        />

        <motion.div
          variants={reduce ? undefined : gridParent}
          initial={reduce ? undefined : "hidden"}
          whileInView={reduce ? undefined : "show"}
          viewport={viewportOnce}
          className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3"
        >
          {CATEGORY_NAMES.map((category) => (
            <motion.div key={category} variants={reduce ? undefined : gridItem} className="h-full">
              <Link
                href={`/listings?category=${categorySlug(category)}`}
                className="bc-card-hover group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
              >
                <div className={cn("relative aspect-[4/3] w-full overflow-hidden", categoryTint(category))}>
                  <ListingImage src={categoryTileImage(category)} alt={`${category} listings`} />
                </div>
                <div className="flex flex-1 items-center justify-between gap-2 p-4">
                  <span className="bc-h3 font-semibold text-ink">{category}</span>
                  <ArrowRight
                    className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-emerald"
                    aria-hidden
                  />
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why choose Bechedaw (Assignment 10 §Home 4 · Section 2)             */
/* ------------------------------------------------------------------ */

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Verified sellers",
    body: "Every seller is reviewed and approved by a Bechedaw admin before a single listing can go live.",
  },
  {
    icon: ListChecks,
    title: "Moderated listings",
    body: "Each item passes a moderation queue, so condition, price and photos are checked up front.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    body: "Card and bKash payments are verified server-side; the amount is always pulled from our database.",
  },
  {
    icon: Star,
    title: "Community reviews",
    body: "Buyers rate sellers after delivery, building rating-based trust across the whole marketplace.",
  },
  {
    icon: Bot,
    title: "AI shopping assistant",
    body: "Describe what you need in plain language and Bechedaw Assistant finds the real listings that match.",
  },
] as const;

const STATS = [
  { value: "12k+", label: "Items listed" },
  { value: "9.6k", label: "Community members" },
  { value: "4.8/5", label: "Average seller rating" },
  { value: "64", label: "Districts reached" },
] as const;

export function WhyChooseUs() {
  const reduce = useReducedMotion();

  return (
    <section className="bc-section">
      <div className="bc-shell">
        <SectionHeading
          eyebrow="Why choose Bechedaw"
          title="Trust is the whole product."
          description="A marketplace only works when both sides can rely on it. These are the guarantees every feature is built around."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <motion.ul
            variants={reduce ? undefined : gridParent}
            initial={reduce ? undefined : "hidden"}
            whileInView={reduce ? undefined : "show"}
            viewport={viewportOnce}
            className="grid gap-5 sm:grid-cols-2"
          >
            {BENEFITS.map((benefit) => (
              <motion.li
                key={benefit.title}
                variants={reduce ? undefined : gridItem}
                className="h-full rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-tint text-emerald">
                  <benefit.icon className="size-5" aria-hidden />
                </span>
                <h3 className="bc-h3 mt-4 font-semibold text-ink">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{benefit.body}</p>
              </motion.li>
            ))}
          </motion.ul>

          <Reveal className="rounded-2xl bg-nav p-7 text-white">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-bright">
              <Sparkles className="size-4" aria-hidden />
              Bechedaw today
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-6">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="tnum font-heading text-3xl font-bold text-white">{stat.value}</dd>
                  <p className="mt-1 text-sm text-white/70">{stat.label}</p>
                </div>
              ))}
            </dl>
            <div className="mt-8 border-t border-white/15 pt-6">
              <div className="flex items-center gap-1.5 text-amber">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" aria-hidden />
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                &ldquo;Sold my old phone the same afternoon I listed it, and the buyer could
                actually verify me. That was never possible in a Facebook group.&rdquo;
              </p>
              <p className="mt-2 text-xs text-white/60">Rima A. · verified seller, Dhaka</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials — rendered only when real reviews are available        */
/* ------------------------------------------------------------------ */

export interface TestimonialItem {
  id: string;
  rating: number;
  comment: string;
  buyerName: string;
}

export function Testimonials({ items }: { items: TestimonialItem[] }) {
  if (items.length === 0) return null;

  const revealItem: Variants = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <section className="bc-section bg-secondary/40">
      <div className="bc-shell">
        <SectionHeading
          eyebrow="Community voices"
          title="Reviews from real Bechedaw buyers."
          description="Only buyers who received a delivered order can review, and only once — so every word here is earned."
        />
        <motion.div
          variants={gridParent}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.slice(0, 3).map((item) => (
            <motion.figure
              key={item.id}
              variants={revealItem}
              className="h-full rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
            >
              <div className="flex items-center gap-1 text-amber-ink">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn("size-4", i < item.rating ? "fill-current" : "opacity-25")}
                    aria-hidden
                  />
                ))}
              </div>
              <blockquote className="mt-4 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{item.comment}&rdquo;
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-2 text-sm">
                <BadgeCheck className="size-4 text-emerald" aria-hidden />
                <span className="font-medium text-ink">{item.buyerName}</span>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Closing call to action (Assignment 10 §Home 4 · Section 5)          */
/* ------------------------------------------------------------------ */

export function ClosingCta() {
  return (
    <section className="pb-20">
      <div className="bc-shell">
        <Reveal className="relative overflow-hidden rounded-3xl bg-cta px-7 py-14 text-cta-ink sm:px-12">
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: `url(${CTA_IMAGE})` }}
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-cta via-cta/90 to-cta/55" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-cta/80 to-transparent" />
          <div className="relative max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-bright">
              Ready when you are
            </p>
            <h2 className="bc-h2 mt-3 font-bold text-cta-ink">
              Clear out the cupboard. Fund the next thing.
            </h2>
            <p className="bc-body mt-4 text-cta-ink-soft">
              List your first item in minutes, reach verified buyers across Bangladesh, and get
              paid securely through the gateway you trust.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/sell" className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 bg-amber px-5 text-[#1a1204] hover:bg-amber/85")}>
                Start Selling
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/listings"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 border-white/30 bg-transparent px-5 text-white hover:border-white/60 hover:bg-white/10 hover:text-white"
                )}
              >
                <Search className="size-4" aria-hidden />
                Explore Listings
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
