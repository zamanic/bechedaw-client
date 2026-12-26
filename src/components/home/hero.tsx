import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { MotionFade } from "@/components/home/motion-primitives";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Community hero card with /market-hero.png and Framer Motion entrance. */
export function Hero() {
  return (
    <section aria-label="Welcome to Bechedaw" className="pt-6 sm:pt-8">
      <div className="bc-shell">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#e8f2ed] ring-1 ring-emerald-900/5">
          <div className="grid items-center gap-8 px-6 py-12 sm:px-10 lg:grid-cols-2 lg:gap-10 lg:px-14 lg:py-16">
            <div>
              <MotionFade immediate delay={0} y={16}>
                <span className="inline-flex items-center rounded-full bg-white/80 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-emerald uppercase shadow-xs">
                  Bangladesh&apos;s community marketplace
                </span>
              </MotionFade>
              <MotionFade immediate delay={0.08} y={20}>
                <h1 className="mt-6 font-heading text-4xl leading-[1.05] font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                  Good finds.
                  <br />
                  <span className="text-emerald">Better stories.</span>
                </h1>
              </MotionFade>
              <MotionFade immediate delay={0.16} y={20}>
                <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600 sm:text-lg">
                  A little pre-loved, a lot to love. Discover unique finds and give the things you love
                  a second life.
                </p>
              </MotionFade>
              <MotionFade immediate delay={0.24} y={18}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/become-a-seller"
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      "h-12 gap-2 rounded-xl bg-emerald px-6 text-white transition-transform hover:-translate-y-0.5 hover:bg-emerald/90"
                    )}
                  >
                    Start Selling
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <Link
                    href="/browse"
                    className="inline-flex h-12 items-center justify-center rounded-xl border border-emerald-900/20 bg-white/60 px-6 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:bg-white"
                  >
                    Explore Listings
                  </Link>
                </div>
              </MotionFade>
              <MotionFade immediate delay={0.32} y={14}>
                <div className="mt-9 flex items-center gap-3">
                  <div className="flex -space-x-2" aria-hidden>
                    {[
                      ["N", "bg-emerald text-white"],
                      ["A", "bg-amber text-on-amber"],
                      ["F", "bg-teal-700 text-white"],
                    ].map(([letter, cls]) => (
                      <span
                        key={letter}
                        className={`grid size-9 place-items-center rounded-full text-xs font-bold ring-2 ring-[#e8f2ed] ${cls}`}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs font-medium text-slate-600 sm:text-sm">
                    Made for our community, by our community.
                  </p>
                </div>
              </MotionFade>
            </div>

            <MotionFade immediate delay={0.18} y={24} className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
              <Image
                src="/market-hero.png"
                alt="Community members sharing second-hand finds"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </MotionFade>
          </div>
        </div>
      </div>
    </section>
  );
}
