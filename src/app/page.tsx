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
import { MotionFade } from "@/components/home/motion-primitives";
import {
  ClosingCta,
  HowItWorks,
  PopularCategories,
  WhyChooseUs,
} from "@/components/home/landing-sections";

export const metadata: Metadata = {
  title: { absolute: "Bechedaw.com | Good finds, better stories" },
  description:
    "A little pre-loved, a lot to love. Discover unique second-hand finds and sell with your community on Bechedaw, Bangladesh's community marketplace.",
};

/** Live-parity landing page section order and copy, backed by local API data. */
export default function Home() {
  return (
    <>
      <Hero />

      <section id="featured" className="scroll-mt-24 py-16 lg:py-20">
        <div className="bc-shell">
          <MotionFade className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-emerald uppercase">
                A few of our favorites
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Featured finds
              </h2>
            </div>
            <Link
              href="/browse"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald hover:underline"
            >
              View all finds
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </MotionFade>

          <MotionFade delay={0.08} className="mt-10">
            <Suspense fallback={<FeaturedListingsSkeleton />}>
              <FeaturedListings />
            </Suspense>
          </MotionFade>
        </div>
      </section>

      <Suspense fallback={<div className="bc-shell py-16"><div className="bc-shimmer h-64 rounded-3xl bg-muted" /></div>}>
        <PopularCategories />
      </Suspense>

      <HowItWorks />
      <WhyChooseUs />

      <Suspense fallback={<HomeTestimonialsSkeleton />}>
        <HomeTestimonials />
      </Suspense>

      <ClosingCta />
    </>
  );
}
