import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";

import {
  FeaturedListings,
  FeaturedListingsSkeleton,
  HomeTestimonials,
  HomeTestimonialsSkeleton,
} from "@/components/home/featured-listings";
import { Hero } from "@/components/home/hero";
import {
  ClosingCta,
  HowItWorks,
  PopularCategories,
  WhyChooseUs,
} from "@/components/home/landing-sections";
import { SectionHeading } from "@/components/home/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  /* Absolute: the landing page is the brand's front door, so its tab title is
     the full strap line rather than "… | Bechedaw". */
  title: { absolute: "Bechedaw | Bangladesh's trusted marketplace" },
  description:
    "Bechedaw is a moderated marketplace for Bangladesh — verified sellers, listings checked before they go live, secure card and bKash payments, and buyer reviews you can rely on.",
};

/**
 * Landing page.
 *
 * Order: the Framer Motion hero slider → six featured listings streamed from the
 * API → the four-step story → category tiles → trust section → real buyer
 * reviews → the closing call to action. The two data-dependent bands sit behind
 * `<Suspense>` so `cacheComponents: true` can prerender the page shell while the
 * database reads stream in.
 */
export default function Home() {
  return (
    <>
      <Hero />

      <div className="relative z-10 bg-background">
        <section id="featured" className="bc-section scroll-mt-24">
          <div className="bc-shell">
            <SectionHeading
              eyebrow="Featured this week"
              title="Popular listings, freshly moderated."
              description="Each item below cleared Bechedaw's moderation queue before it went live — a real seller, a checked condition, and a price you can trust."
              action={
                <Link
                  href="/listings"
                  className={cn(buttonVariants({ variant: "outline" }), "gap-2")}
                >
                  Browse all listings
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              }
            />

            <div className="mt-10">
              <Suspense fallback={<FeaturedListingsSkeleton />}>
                <FeaturedListings />
              </Suspense>
            </div>
          </div>
        </section>

        <HowItWorks />
        <PopularCategories />
        <WhyChooseUs />

        <Suspense fallback={<HomeTestimonialsSkeleton />}>
          <HomeTestimonials />
        </Suspense>

        <ClosingCta />
      </div>
    </>
  );
}
