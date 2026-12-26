import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { NewsletterForm } from "@/components/newsletter-form";

/** Live-parity footer: dark forest green, Explore / About columns, newsletter. */
export function SiteFooter() {
  return (
    <footer className="mt-auto bg-[#0c3f3b] text-white">
      <div className="bc-shell py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1.4fr]">
          <div>
            <Logo href="/" tone="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/75">
              Good things deserve a second life. Buy and sell with your community, one great find at
              a time.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/browse" className="transition hover:text-white">
                  Browse listings
                </Link>
              </li>
              <li>
                <Link href="/#categories" className="transition hover:text-white">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/become-a-seller" className="transition hover:text-white">
                  Start selling
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">About</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/about" className="transition hover:text-white">
                  Our story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-white">
                  Contact us
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-white">
                  Terms &amp; conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-lg font-semibold text-white">A little good in your inbox</h3>
            <p className="mt-2 text-xs leading-relaxed text-white/70">
              Fresh finds, community stories and marketplace tips. No spam.
            </p>
            <div className="mt-4 [&_button]:bg-amber [&_button]:text-on-amber [&_button]:hover:bg-amber/90 [&_input]:border-white/20 [&_input]:bg-white/10 [&_input]:text-white [&_input]:placeholder:text-white/50">
              <NewsletterForm />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/65">
          <p>© 2026 Bechedaw.com. Made for better second lives.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a href="mailto:support@bechedaw.com" className="hover:text-white">
              support@bechedaw.com
            </a>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-white">
              Support
            </Link>
          </div>
          <div className="flex items-center gap-2" aria-label="Social media links">
            <a
              href="https://x.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Bechedaw on X"
              className="grid size-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              {/* New X logo mark (not the legacy Twitter bird). */}
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Bechedaw on Facebook"
              className="grid size-9 place-items-center rounded-full bg-white/10 text-sm font-bold text-white transition hover:bg-white/20"
            >
              f
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Bechedaw on Instagram"
              className="grid size-9 place-items-center rounded-full bg-white/10 text-xs font-bold text-white transition hover:bg-white/20"
            >
              ig
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
