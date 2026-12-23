import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The rules that apply to buying and selling on Bechedaw — accounts, listing moderation, payments and receipts, delivery, refunds, reviews and prohibited items.",
};

interface Term {
  id: string;
  heading: string;
  body: string[];
}

const TERMS: Term[] = [
  {
    id: "using-bechedaw",
    heading: "Using Bechedaw",
    body: [
      "Bechedaw is a marketplace for second-hand and small-business goods in Bangladesh. We host the listings, moderate them, and record the orders; the sale itself is between a buyer and a seller.",
      "By creating an account you agree to these terms. If you do not agree with them, please do not use the marketplace.",
    ],
  },
  {
    id: "accounts",
    heading: "Accounts and eligibility",
    body: [
      "You need one account to buy or sell, and you are responsible for what happens under it. Keep your sign-in details private — a session is issued as a signed token, and anyone holding it can act as you.",
      "You must be old enough to enter a contract in your jurisdiction. Accounts may be suspended or banned for fraud, for repeated listing violations, or for abuse of another member.",
    ],
  },
  {
    id: "selling",
    heading: "Selling on Bechedaw",
    body: [
      "Selling requires an approved seller application. Every application is reviewed by a human before any listing can be published, and approval can be withdrawn if the rules here are broken.",
      "You must describe items truthfully, use photographs of the actual item, state the real condition grade, and own the right to sell what you list. Prices you publish are the prices we charge — the amount on an order is read from our own database record, never from the browser.",
    ],
  },
  {
    id: "listings",
    heading: "Listings and moderation",
    body: [
      "Listings enter a moderation queue and are checked before they become visible. A listing may be returned with a reason, and listings that are misleading or prohibited are removed.",
      "Featured placement changes how a listing is displayed. It never changes whether it passes moderation.",
    ],
  },
  {
    id: "payments",
    heading: "Payments, fees and receipts",
    body: [
      "Payments are collected through our payment partners — card payments via Stripe, and local payments via SSLCommerz. An order is only marked as paid when the gateway confirms it for that order; a browser redirect on its own is not proof of payment.",
      "Where a listing fee or commission applies, it is stated on the listing before you pay. A receipt for every completed payment is available from your dashboard, and the order status and payment status are tracked separately so you always know which step is pending.",
    ],
  },
  {
    id: "delivery",
    heading: "Delivery, disputes and refunds",
    body: [
      "Sellers are responsible for packing and delivery times, and buyers are responsible for providing a usable address and phone number. Track an order from placed, to confirmed, to shipped, to delivered.",
      "If an item does not match its listing, or never arrives, contact support with your order number. We can pause a seller, hold a payment and refund an order: payments move to refunded only through the gateway, so refunds take as long as the gateway takes to settle.",
    ],
  },
  {
    id: "reviews",
    heading: "Reviews",
    body: [
      "A review can only be written by the buyer of a delivered order, and only once. Reviews must describe your experience with the item or the seller, not unrelated grievances.",
      "We remove reviews that are abusive, that contain personal data, or that were clearly written to manipulate a rating.",
    ],
  },
  {
    id: "prohibited",
    heading: "Prohibited items and behaviour",
    body: [
      "You may not list stolen goods, counterfeits, weapons, drugs, live animals, human tissue, regulated medicines, or anything unlawful in Bangladesh. You may not attempt to move a transaction off the platform to avoid moderation, or scrape, overload or probe the service.",
      "Attempts to bypass moderation, payment verification or access controls are grounds for immediate suspension and, where appropriate, a report to the authorities.",
    ],
  },
  {
    id: "data",
    heading: "Your data",
    body: [
      "We store the details needed to run the marketplace: your account details, your listings, your orders, and any notes attached to them. Delivery details are shared with the seller who has to deliver your order, and nowhere else.",
      "Verification documents you upload for a seller application are visible to reviewing administrators only. They are never shown on a storefront.",
    ],
  },
  {
    id: "changes",
    heading: "Changes to these terms",
    body: [
      "These terms will change as the marketplace does. Material changes are announced on this page before they take effect, and continuing to use Bechedaw after a change means you accept the updated terms.",
    ],
  },
  {
    id: "contact",
    heading: "Contact",
    body: [
      "Questions about these terms, a listing, or an order go to support@bechedaw.com. Reports about a seller or a suspected fraudulent listing go to trust@bechedaw.com and are read by a moderator.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <section className="border-b border-border/70">
        <div className="bc-shell pt-12 pb-10 sm:pt-16">
          <p className="bc-eyebrow">Terms of use</p>
          <h1 className="bc-h1 mt-3 max-w-3xl font-bold text-ink">
            The short version: be honest, or sell somewhere else.
          </h1>
          <p className="bc-body mt-5 max-w-2xl text-muted-foreground">
            These are the rules that apply when you buy or sell on Bechedaw, written to match what
            the platform actually does rather than what a lawyer would prefer it to say.
          </p>
        </div>
      </section>

      <section className="bc-section">
        <div className="bc-shell grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
          <nav aria-label="Sections" className="lg:sticky lg:top-24">
            <p className="bc-eyebrow">On this page</p>
            <ol className="mt-4 space-y-2">
              {TERMS.map((term, index) => (
                <li key={term.id}>
                  <a
                    href={`#${term.id}`}
                    className="flex gap-2 text-sm text-muted-foreground transition-colors hover:text-emerald"
                  >
                    <span className="tnum font-mono text-xs text-muted-foreground/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {term.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="max-w-3xl">
            {TERMS.map((term, index) => (
              <section key={term.id} id={term.id} className="scroll-mt-24 pb-10 last:pb-0">
                <h2 className="bc-h3 font-semibold text-ink">
                  <span className="tnum mr-2 font-mono text-sm font-semibold text-amber-ink">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {term.heading}
                </h2>
                {term.body.map((paragraph) => (
                  <p key={paragraph} className="bc-body mt-3 text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}

            <div className="mt-4 rounded-2xl bg-secondary/50 p-6 ring-1 ring-foreground/10">
              <h2 className="font-semibold text-ink">Still have a question?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Payment and order questions go to support@bechedaw.com. Anything about a seller or a
                suspicious listing goes to trust@bechedaw.com.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link href="/contact" className={cn(buttonVariants({ size: "lg" }), "h-11")}>
                  Contact us
                </Link>
                <Link
                  href="/about"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
                >
                  How moderation works
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
