import type { Metadata } from "next";
import Link from "next/link";
import { Clock, LifeBuoy, MapPin, ShieldCheck, Store, type LucideIcon } from "lucide-react";

import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/home/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach the Bechedaw team — buyer support for orders and payments, a seller desk for applications and listings, and a dedicated address for reporting a listing or a seller.",
};

/* ------------------------------------------------------------------ */
/* The three real routes to a human                                    */
/* ------------------------------------------------------------------ */

const CHANNELS = [
  {
    icon: LifeBuoy,
    label: "Buyer support",
    email: "support@bechedaw.com",
    body: "Orders, delivery, payments, refunds and receipts. Quote your order number and we can act immediately.",
  },
  {
    icon: Store,
    label: "Seller desk",
    email: "sellers@bechedaw.com",
    body: "Seller applications, listing moderation decisions, featured placement and account questions.",
  },
  {
    icon: ShieldCheck,
    label: "Trust & safety",
    email: "trust@bechedaw.com",
    body: "Report a listing, a seller or anything that feels off. Every report is read by a moderator, not a bot.",
  },
] as const;

/*
 * Brand marks are inlined rather than pulled from an icon set: lucide dropped
 * its brand glyphs, so shipping our own keeps the dependency list unchanged
 * (same reasoning as the footer and the Google mark on the sign-in page).
 */
function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.657l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.83v1.64h.05c.53-.95 1.83-1.95 3.77-1.95C21.6 8.69 22 11 22 14v7h-4v-6.2c0-1.48-.03-3.38-2.06-3.38-2.06 0-2.38 1.6-2.38 3.27V21h-4V9Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "X", href: "https://www.x.com/numerizam", icon: XIcon },
  { label: "Facebook", href: "https://www.facebook.com/numerizam", icon: FacebookIcon },
  { label: "LinkedIn", href: "https://linkedin.com/in/numerizam", icon: LinkedInIcon },
] as const;

export default function ContactPage() {
  return (
    <>
      {/* Hero ---------------------------------------------------------- */}
      <section className="border-b border-border/70">
        <div className="bc-shell pt-12 pb-10 sm:pt-16">
          <p className="bc-eyebrow">Contact</p>
          <h1 className="bc-h1 mt-3 max-w-3xl font-bold text-ink">
            Talk to a human. That was the whole idea.
          </h1>
          <p className="bc-body mt-5 max-w-2xl text-muted-foreground">
            Bechedaw is moderated by people, so there is always someone at the other end. Pick the
            address that matches your question — orders and payments, selling, or a report — and you
            will get a reply from a real member of the team.
          </p>
        </div>
      </section>

      {/* Form + channels ---------------------------------------------- */}
      <section className="bc-section">
        <div className="bc-shell grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-start">
          <Reveal className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
            <h2 className="bc-h3 font-semibold text-ink">Send us a message</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Tell us what happened and what you would like us to do. The more detail you give, the
              fewer round-trips this takes.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </Reveal>

          <div className="space-y-5">
            <ChannelList />

            <Reveal className="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
              <dl className="space-y-5">
                <div className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-tint text-emerald">
                    <Clock className="size-4" aria-hidden />
                  </span>
                  <div>
                    <dt className="font-medium text-ink">Support hours</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      Sunday–Thursday, 10:00–19:00 (BST). Messages sent outside these hours are
                      answered the next working day.
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-tint text-emerald">
                    <MapPin className="size-4" aria-hidden />
                  </span>
                  <div>
                    <dt className="font-medium text-ink">Office</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      Level 4, House 27, Road 11, Banani, Dhaka 1213, Bangladesh
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-6 border-t border-border/70 pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Follow Bechedaw
                </p>
                <ul className="mt-3 flex items-center gap-2.5">
                  {SOCIAL_LINKS.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Bechedaw on ${social.label} (opens in a new tab)`}
                        className="inline-flex size-9 items-center justify-center rounded-full bg-secondary text-muted-foreground ring-1 ring-foreground/10 transition-colors hover:bg-emerald hover:text-on-emerald focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
                      >
                        <social.icon />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">
                  Looking for something else first? The{" "}
                  <Link
                    href="/listings"
                    className="font-medium text-emerald underline-offset-4 hover:underline"
                  >
                    browse page
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/about"
                    className="font-medium text-emerald underline-offset-4 hover:underline"
                  >
                    how moderation works
                  </Link>{" "}
                  answer most questions without a ticket.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Reporting band ------------------------------------------------- */}
      <section className="bc-section border-t border-border/70 bg-secondary/40">
        <div className="bc-shell">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="bc-eyebrow">Report something</p>
              <h2 className="bc-h2 mt-3 font-bold text-ink">
                A bad listing is our problem, not yours.
              </h2>
              <p className="bc-body mt-4 max-w-2xl text-muted-foreground">
                If an item does not match its description, a seller goes quiet after payment, or a
                listing looks fraudulent, send it to our trust &amp; safety address with the listing
                link. We can pause a seller, hold a payment and refund an order — you do not have to
                negotiate with anyone on your own.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="mailto:trust@bechedaw.com"
                  className={cn(buttonVariants({ size: "lg" }), "h-11")}
                >
                  Email trust@bechedaw.com
                </a>
                <Link
                  href="/terms"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
                >
                  Read the terms
                </Link>
              </div>
            </div>

            <Reveal className="rounded-2xl bg-card p-7 ring-1 ring-foreground/10">
              <h3 className="bc-h3 font-semibold text-ink">What helps us act fast</h3>
              <ul className="mt-6 space-y-4">
                {[
                  "The order number from your dashboard, or the listing link.",
                  "The email address on your Bechedaw account.",
                  "Photos or screenshots that show the problem.",
                  "What outcome you are looking for — refund, replacement or a takedown.",
                ].map((tip) => (
                  <li key={tip} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald" aria-hidden />
                    {tip}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

function ChannelList() {
  return (
    <Reveal className="space-y-3">
      {CHANNELS.map((channel) => (
        <a
          key={channel.email}
          href={`mailto:${channel.email}`}
          className="bc-card-hover flex gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10"
        >
          <ChannelIcon icon={channel.icon} />
          <div className="min-w-0">
            <p className="font-medium text-ink">{channel.label}</p>
            <p className="mt-0.5 truncate text-sm font-semibold text-emerald">{channel.email}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{channel.body}</p>
          </div>
        </a>
      ))}
    </Reveal>
  );
}

function ChannelIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-tint text-emerald">
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
