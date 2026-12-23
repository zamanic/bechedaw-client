import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Handshake,
  ListChecks,
  MessageSquareQuote,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
  X,
} from "lucide-react";

import { Reveal, SectionHeading } from "@/components/home/reveal";
import { ClosingCta } from "@/components/home/landing-sections";
import { buttonVariants } from "@/components/ui/button";
import { ABOUT_IMAGE } from "@/lib/images";
import { serverFetch } from "@/lib/server-api";
import type { Category, Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Bechedaw is a moderated marketplace for Bangladesh: every seller is reviewed by a human, every listing is checked before it goes live, and every payment is verified server-side.",
};

/* ------------------------------------------------------------------ */
/* How moderation actually works                                       */
/* ------------------------------------------------------------------ */

const MODERATION_STEPS = [
  {
    icon: Store,
    title: "A seller applies",
    body: "Business name, description and a photo of an ID document go into a queue. No listing can be published until an administrator has read that application and approved it.",
  },
  {
    icon: ListChecks,
    title: "Every listing is reviewed",
    body: "Title, photos, condition and price are checked against our marketplace rules before the item becomes visible. Items that fail are returned with a reason, not silently dropped.",
  },
  {
    icon: ShieldCheck,
    title: "Payments are verified on the server",
    body: "The amount is always read from our own database record, never from the browser. An order is only marked paid when the gateway confirms it — a redirect is not proof of payment.",
  },
  {
    icon: MessageSquareQuote,
    title: "Buyers hold sellers to account",
    body: "Reviews can only be written by a buyer of a delivered order, and only once. That one rule turns a rating into something worth trusting.",
  },
] as const;

/* ------------------------------------------------------------------ */
/* The lines we do not cross                                           */
/* ------------------------------------------------------------------ */

const REFUSALS = [
  "No paid placement in the moderation queue. Featuring a listing changes how it is displayed, never whether it passes.",
  "No unverified sellers. An account cannot publish before an administrator approves its application.",
  "No hidden pricing. The order amount comes from the database record, so what you see is what is charged.",
  "No selling your data. Your details go to the seller who has to deliver your order — nowhere else.",
] as const;

const COMMITMENTS = [
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    body: "Approved by a person, with a business identity on record.",
  },
  {
    icon: Scale,
    title: "Honest condition grades",
    body: "New, like new, used or refurbished — stated on the listing, not in a chat.",
  },
  {
    icon: Handshake,
    title: "Held payments",
    body: "Money only moves once the gateway confirms it for that order.",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      {/* Hero ---------------------------------------------------------- */}
      <section className="bc-shell pt-12 pb-4 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center">
          <div>
            <p className="bc-eyebrow">About Bechedaw</p>
            <h1 className="bc-h1 mt-3 font-bold text-ink">
              A marketplace run by moderators, not by luck.
            </h1>
            <p className="bc-body mt-5 max-w-2xl text-muted-foreground">
              Bechedaw began with one annoying question: why is buying something second-hand in
              Bangladesh still a gamble? You message a stranger, hope the photo was taken this
              month, hope the price does not change at the door, and hope the item works when it
              arrives. We built the opposite of that.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/listings" className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}>
                Explore listings
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/sell"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
              >
                Become a seller
              </Link>
            </div>
          </div>

          <Reveal className="relative">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl ring-1 ring-foreground/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ABOUT_IMAGE}
                alt="A Bechedaw seller standing in a small shop packed with neatly arranged goods"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mt-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:absolute sm:-bottom-6 sm:left-6 sm:mt-0 sm:max-w-xs">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
                <Sparkles className="size-3.5" aria-hidden />
                Our single rule
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Nothing appears on Bechedaw until a human has looked at it — the seller and the
                listing both.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* How moderation works ------------------------------------------ */}
      <section className="bc-section">
        <div className="bc-shell">
          <SectionHeading
            eyebrow="How moderation works"
            title="Four checks stand between a listing and you."
            description="Most marketplaces moderate after the fact. We do it before, because a returned item is a worse experience than an item that was never listed."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MODERATION_STEPS.map((step, index) => (
              <Reveal
                key={step.title}
                className="h-full rounded-2xl bg-card p-6 ring-1 ring-foreground/10"
              >
                <span className="font-mono text-xs font-semibold tracking-widest text-amber-ink">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mt-4 flex size-11 items-center justify-center rounded-xl bg-emerald-tint text-emerald">
                  <step.icon className="size-5" aria-hidden />
                </span>
                <h3 className="bc-h3 mt-4 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* What we will not do ------------------------------------------ */}
      <section className="bc-section bg-secondary/40">
        <div className="bc-shell">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
            <div>
              <p className="bc-eyebrow">The lines we do not cross</p>
              <h2 className="bc-h2 mt-3 font-bold text-ink">
                Trust is expensive to earn and cheap to lose.
              </h2>
              <p className="bc-body mt-4 text-muted-foreground">
                We would rather grow slowly than quietly make an exception. These four rules are
                written into the platform itself — not into a policy page nobody reads.
              </p>

              <ul className="mt-8 space-y-4">
                {REFUSALS.map((rule) => (
                  <li key={rule} className="flex gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-status-cancelled/15 text-status-cancelled">
                      <X className="size-3" aria-hidden />
                    </span>
                    <p className="text-sm leading-relaxed text-muted-foreground">{rule}</p>
                  </li>
                ))}
              </ul>
            </div>

            <Reveal className="rounded-2xl bg-card p-7 ring-1 ring-foreground/10">
              <h3 className="bc-h3 font-semibold text-ink">What you can count on instead</h3>
              <ul className="mt-6 space-y-5">
                {COMMITMENTS.map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-tint text-emerald">
                      <item.icon className="size-4" aria-hidden />
                    </span>
                    <div>
                      <p className="inline-flex items-center gap-1.5 font-medium text-ink">
                        <Check className="size-4 text-emerald" aria-hidden />
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-border/70 pt-6">
                <Suspense fallback={<LiveNumbersSkeleton />}>
                  <LiveNumbers />
                </Suspense>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}

/**
 * Real counts, read from the same endpoints the browse page uses. An "about"
 * page that quotes a made-up member number is a small lie that costs a lot of
 * credibility, so the panel shows only what the database can back up.
 */
async function LiveNumbers() {
  const [listings, categories] = await Promise.all([
    serverFetch<Paginated<unknown>>("/api/listings?pageSize=1"),
    serverFetch<{ data: Category[] }>("/api/categories"),
  ]);

  const liveListings = listings?.pagination.totalItems;
  const liveCategories = categories?.data.length;

  return (
    <dl className="grid grid-cols-2 gap-6">
      <div>
        <dt className="text-sm text-muted-foreground">Live listings right now</dt>
        <dd className="tnum font-heading text-3xl font-bold text-ink">
          {liveListings === undefined ? "—" : liveListings.toLocaleString("en-US")}
        </dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Open categories</dt>
        <dd className="tnum font-heading text-3xl font-bold text-ink">
          {liveCategories === undefined ? "—" : liveCategories}
        </dd>
      </div>
    </dl>
  );
}

function LiveNumbersSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-6">
      {[0, 1].map((i) => (
        <div key={i} className="space-y-2">
          <div className="bc-shimmer h-3 w-28 rounded-full bg-muted" />
          <div className="bc-shimmer h-8 w-20 rounded-md bg-muted" />
        </div>
      ))}
    </div>
  );
}
