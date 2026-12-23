import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, BadgeCheck, CalendarDays, Heart, ShieldCheck } from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/guards";
import { PROFILE_PATH } from "@/lib/nav";
import { serverFetch } from "@/lib/server-api";
import {
  APPLICATION_STATUS_LABEL,
  formatDate,
  ROLE_LABEL,
  type Me,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Profile",
  robots: { index: false, follow: false },
};

/**
 * One account form for all three roles. The live profile is re-read from the
 * API rather than trusted from the cookie cache, so the form can never offer a
 * stale name back to the user who just changed it.
 */
export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileView />
    </Suspense>
  );
}

async function ProfileView() {
  const session = await requireUser(PROFILE_PATH);

  const result = await serverFetch<{ user: Me }>("/api/users/me", { auth: true });
  const profile = result?.user ?? null;

  const isSeller = session.role === "seller";
  const name = profile?.name ?? session.name;
  const email = profile?.email ?? session.email;
  const image = profile?.image ?? session.image;
  const phone = profile?.phone ?? session.phone;
  const address = profile?.address ?? session.address;
  const businessName = profile?.businessName ?? session.businessName;
  const businessDescription = profile?.businessDescription ?? session.businessDescription;

  return (
    <div className="space-y-8">
      <DashboardPageHeader
        eyebrow="Account settings"
        title="Your Bechedaw profile."
        description="Your display name, photo and delivery address. Sellers also edit the storefront details buyers see on every listing."
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_18rem] xl:items-start">
        <ProfileForm
          name={name}
          email={email}
          image={image}
          phone={phone}
          address={address}
          businessName={businessName}
          businessDescription={businessDescription}
          isSeller={isSeller}
        />

        <aside className="space-y-4 xl:sticky xl:top-24">
          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck className="size-4 text-emerald" aria-hidden />
              Account
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Role</dt>
                <dd>
                  <Badge className="rounded-full border-0 bg-emerald-tint text-emerald">
                    {ROLE_LABEL[session.role]}
                  </Badge>
                </dd>
              </div>

              {session.role !== "admin" && session.sellerStatus ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Seller status</dt>
                  <dd>
                    <Badge className="rounded-full border-0 bg-amber-tint text-amber-ink">
                      {APPLICATION_STATUS_LABEL[session.sellerStatus]}
                    </Badge>
                  </dd>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <CalendarDays className="size-3.5" aria-hidden />
                  Member since
                </dt>
                <dd className="text-ink">{formatDate(session.createdAt)}</dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Heart className="size-3.5" aria-hidden />
                  Saved items
                </dt>
                <dd className="text-ink tabular-nums">{profile?.wishlistCount ?? 0}</dd>
              </div>
            </dl>
          </div>

          {session.role === "seller" && session.sellerStatus === "approved" ? (
            <Link
              href={`/sellers/${session.id}`}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-11 w-full justify-between gap-2"
              )}
            >
              <span className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-emerald" aria-hidden />
                View storefront
              </span>
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-8">
      <div className="border-b border-border/70 pb-6">
        <div className="bc-shimmer h-3 w-32 rounded-full bg-muted" />
        <div className="bc-shimmer mt-3 h-8 w-64 rounded-lg bg-muted" />
        <div className="bc-shimmer mt-3 h-4 w-full max-w-xl rounded-full bg-muted" />
      </div>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-5">
          <div className="bc-shimmer h-32 rounded-2xl bg-muted" />
          <div className="bc-shimmer h-20 rounded-2xl bg-muted" />
          <div className="bc-shimmer h-20 rounded-2xl bg-muted" />
          <div className="bc-shimmer h-11 w-40 rounded-xl bg-muted" />
        </div>
        <div className="bc-shimmer h-56 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
