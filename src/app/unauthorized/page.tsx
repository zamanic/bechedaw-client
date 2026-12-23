import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Access denied",
  description:
    "You are signed in, but this part of Bechedaw needs a different role — a seller account, an approved seller application or administrator rights.",
  robots: { index: false, follow: false },
};

export default function UnauthorizedPage() {
  return (
    <div className="bc-shell flex flex-1 items-center justify-center py-24">
      <div className="max-w-xl text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-tint text-amber-ink">
          <ShieldAlert className="size-7" aria-hidden />
        </span>
        <p className="bc-eyebrow mt-6">Error 403</p>
        <h1 className="bc-h1 mt-3 font-bold text-ink">You don&apos;t have access to that page.</h1>
        <p className="bc-body mt-4 text-muted-foreground">
          You are signed in — this page just belongs to a different role. Seller tools unlock after
          an administrator approves your application, and the moderation tools are for Bechedaw
          administrators only.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            Return to Home
          </Link>
          <Link
            href="/listings"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Explore listings
          </Link>
        </div>

        <div className="mt-10 rounded-2xl bg-secondary/50 p-6 text-left ring-1 ring-foreground/10">
          <h2 className="text-sm font-semibold text-ink">Looking for seller access?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Anyone with a Bechedaw account can apply. Send your business details and a verification
            document, and an administrator reviews it.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/become-a-seller"
              className="text-sm font-semibold text-emerald underline-offset-4 hover:underline"
            >
              Become a seller
            </Link>
            <Link
              href="/contact"
              className="text-sm font-semibold text-emerald underline-offset-4 hover:underline"
            >
              Contact support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
