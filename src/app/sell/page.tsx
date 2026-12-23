import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Check,
  ClipboardCheck,
  Clock,
  CreditCard,
  ListChecks,
  ShieldCheck,
  Store,
  TrendingUp,
} from "lucide-react";

import { ClosingCta } from "@/components/home/landing-sections";
import { Reveal, SectionHeading } from "@/components/home/reveal";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser, type CurrentUser } from "@/lib/auth-server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Start selling",
  description:
    "Sell on Bechedaw: apply with your business details, get approved by a moderator, publish moderated listings and get paid when the buyer confirms delivery.",
};

/* ------------------------------------------------------------------ */
/* The seller path                                                     */
/* ------------------------------------------------------------------ */

const SELLER_STEPS = [
  {
    icon: ClipboardCheck,
    title: "Apply in one form",
    body: "Give us your business name, a short description of what you sell and a photo of an NID or business document.",
  },
  {
    icon: ShieldCheck,
    title: "An admin reviews it",
    body: "A person reads every application. You are approved, or you get a reason and can fix it and resubmit.",
  },
  {
    icon: ListChecks,
    title: "Publish listings that pass moderation",
    body: "Approved sellers can create listings. Each one is checked before it becomes visible to buyers.",
  },
  {
    icon: Banknote,
    title: "Get paid when delivery is confirmed",
    body: "The order amount is held against the gateway's confirmation, so a payment is never marked paid on a redirect alone.",
  },
] as const;

const SELLER_BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Buyers know you are real",
    body: "Your storefront carries a verified badge, your ratings and every listing you have live.",
  },
  {
    icon: Store,
    title: "A storefront, not a chat thread",
    body: "All of your listings in one place, so buyers can see everything you sell without scrolling a group.",
  },
  {
    icon: CreditCard,
    title: "Payments you can trust",
    body: "Buyers pay card via Stripe or bKash via SSLCommerz. The amount always comes from our database record.",
  },
  {
    icon: TrendingUp,
    title: "Numbers, not guesses",
    body: "Your dashboard shows views, orders, revenue and the reviews behind your rating.",
  },
] as const;

const REQUIREMENTS = [
  "A business or shop name — 3 to 80 characters.",
  "A description of what you sell — at least 20 characters.",
  "A photo of an NID or a business document, uploaded or linked.",
  "A Bechedaw account you can sign back into — that is what carries your application.",
] as const;

export default function SellPage() {
  return (
    <Suspense fallback={<SellSkeleton />}>
      <SellHub />
    </Suspense>
  );
}

async function SellHub() {
  const user = await getCurrentUser();

  if (!user) return <SignedOutNotice />;

  const cta = ctaFor(user);

  return (
    <>
      {/* Hero ---------------------------------------------------------- */}
      <section className="border-b border-border/70">
        <div className="bc-shell pt-12 pb-10 sm:pt-16">
          <p className="bc-eyebrow">Start selling on Bechedaw</p>
          <h1 className="bc-h1 mt-3 max-w-3xl font-bold text-ink">
            Clear out the cupboard. Fund the next thing.
          </h1>
          <p className="bc-body mt-5 max-w-2xl text-muted-foreground">
            Selling here works differently from a social-media group. You register once, an
            administrator verifies who you are, and then every item you list is checked before a
            buyer sees it. That queue is the reason buyers come back.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={cta.href} className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}>
              {cta.label}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/listings"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
            >
              See what sells
            </Link>
          </div>

          {user.sellerStatus === "pending" ? (
            <StatusBanner
              icon={Clock}
              tone="pending"
              title="Your application is under review"
              body="An administrator has your application in the queue. You can check the decision on your verification page at any time."
            />
          ) : null}

          {user.sellerStatus === "rejected" ? (
            <StatusBanner
              icon={AlertTriangle}
              tone="rejected"
              title="Your last application was not approved"
              body="The review note explains what to change. Update your details and submit again — there is no penalty for resubmitting."
            />
          ) : null}
        </div>
      </section>

      {/* The path ------------------------------------------------------ */}
      <section className="bc-section">
        <div className="bc-shell">
          <SectionHeading
            eyebrow="How becoming a seller works"
            title="Four steps, and a human at the gates."
            description="Nothing about this is automatic. That is deliberate: a marketplace where anyone can publish anything is a marketplace nobody trusts."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SELLER_STEPS.map((step, index) => (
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

      {/* Benefits + requirements --------------------------------------- */}
      <section className="bc-section bg-secondary/40">
        <div className="bc-shell grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <div>
            <p className="bc-eyebrow">What you get</p>
            <h2 className="bc-h2 mt-3 font-bold text-ink">
              Built for people who actually have things to sell.
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {SELLER_BENEFITS.map((benefit) => (
                <Reveal
                  key={benefit.title}
                  className="h-full rounded-2xl bg-card p-5 ring-1 ring-foreground/10"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-tint text-emerald">
                    <benefit.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-semibold text-ink">{benefit.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {benefit.body}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal className="rounded-2xl bg-card p-7 ring-1 ring-foreground/10">
            <h2 className="bc-h3 font-semibold text-ink">Have this ready before you apply</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The form takes a couple of minutes. These four things are everything it asks for.
            </p>
            <ul className="mt-6 space-y-4">
              {REQUIREMENTS.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-tint text-emerald">
                    <Check className="size-3" aria-hidden />
                  </span>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item}</p>
                </li>
              ))}
            </ul>

            <div className="mt-7 border-t border-border/70 pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Applying as
              </p>
              <p className="mt-2 font-medium text-ink">{user.name || "—"}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <Link
                href="/become-a-seller"
                className={cn(buttonVariants({ size: "lg" }), "mt-5 h-11 w-full gap-2")}
              >
                Open the seller application
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}

/* ------------------------------------------------------------------ */

function ctaFor(user: CurrentUser): { label: string; href: string } {
  if (user.role === "admin") {
    return { label: "Open the admin dashboard", href: "/dashboard/admin" };
  }
  if (user.role === "seller" && user.sellerStatus === "approved") {
    return { label: "Go to your seller dashboard", href: "/dashboard/seller" };
  }
  if (user.sellerStatus === "pending") {
    return { label: "Check your application status", href: "/dashboard/seller/status" };
  }
  if (user.sellerStatus === "rejected") {
    return { label: "Update and resubmit your application", href: "/become-a-seller" };
  }
  return { label: "Start your seller application", href: "/become-a-seller" };
}

function StatusBanner({
  icon: Icon,
  tone,
  title,
  body,
}: {
  icon: typeof Clock;
  tone: "pending" | "rejected";
  title: string;
  body: string;
}) {
  return (
    <div
      className={cn(
        "mt-8 flex max-w-2xl gap-3 rounded-2xl p-5 ring-1 ring-foreground/10",
        tone === "pending" ? "bg-amber-tint" : "bg-status-cancelled/10"
      )}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl bg-card ring-1 ring-foreground/10",
          tone === "pending" ? "text-amber-ink" : "text-status-cancelled"
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div>
        <p className="font-medium text-ink">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}

function SignedOutNotice() {
  return (
    <div className="bc-shell py-20">
      <div className="mx-auto max-w-xl text-center">
        <p className="bc-eyebrow">Start selling</p>
        <h1 className="bc-h2 mt-3 font-bold text-ink">Sign in to keep going.</h1>
        <p className="bc-body mt-4 text-muted-foreground">
          The seller application is tied to your Bechedaw account, so we need to know who is asking.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/sign-in?redirectTo=/sell"
            className={cn(buttonVariants({ size: "lg" }), "h-11")}
          >
            Sign in
          </Link>
          <Link
            href="/sign-up?role=seller"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
          >
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}

function SellSkeleton() {
  return (
    <div className="bc-shell pt-12 pb-10 sm:pt-16">
      <div className="bc-shimmer h-3 w-40 rounded-full bg-muted" />
      <div className="bc-shimmer mt-4 h-12 w-full max-w-2xl rounded-lg bg-muted" />
      <div className="bc-shimmer mt-4 h-4 w-full max-w-xl rounded-full bg-muted" />
      <div className="bc-shimmer mt-8 h-11 w-56 rounded-lg bg-muted" />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
            <div className="bc-shimmer h-11 w-11 rounded-xl bg-muted" />
            <div className="bc-shimmer mt-4 h-4 w-3/4 rounded-full bg-muted" />
            <div className="bc-shimmer mt-3 h-3 w-full rounded-full bg-muted" />
            <div className="bc-shimmer mt-2 h-3 w-5/6 rounded-full bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
