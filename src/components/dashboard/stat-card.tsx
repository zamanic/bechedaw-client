"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Clock,
  Eye,
  Heart,
  Layers,
  ListChecks,
  Package,
  ShieldCheck,
  Star,
  Store,
  Tags,
  TrendingUp,
  Users,
  UserX,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { StaggerGrid } from "@/components/dashboard/stagger-grid";
import { gridItem } from "@/lib/motion/variants";
import { cn } from "@/lib/utils";

/**
 * The KPI row of every dashboard.
 *
 * Values arrive pre-formatted (`formatBDT` for money, `toLocaleString` for
 * counts) and icons arrive as a key into a local map — a function component
 * cannot cross the server/client boundary, so the tile never receives one.
 */

const ICONS = {
  orders: Package,
  spend: Wallet,
  revenue: Banknote,
  reviews: Star,
  wishlist: Heart,
  listings: Layers,
  views: Eye,
  sales: TrendingUp,
  users: Users,
  sellers: Store,
  rating: BadgeCheck,
  pending: Clock,
  moderation: ListChecks,
  banned: UserX,
  categories: Tags,
  trust: ShieldCheck,
  attention: AlertTriangle,
} satisfies Record<string, LucideIcon>;

export type StatIcon = keyof typeof ICONS;

const TONE_CLASS = {
  emerald: "bg-emerald-tint text-emerald",
  amber: "bg-amber-tint text-amber-ink",
  sky: "bg-condition-like-new/12 text-condition-like-new",
  violet: "bg-condition-refurbished/12 text-condition-refurbished",
} as const;

export type StatTone = keyof typeof TONE_CLASS;

export interface StatItem {
  icon: StatIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: StatTone;
  href?: string;
}

export function StatGrid({ items }: { items: StatItem[] }) {
  return (
    <StaggerGrid className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <StatCard key={item.label} item={item} />
      ))}
    </StaggerGrid>
  );
}

function StatCard({ item }: { item: StatItem }) {
  const Icon = ICONS[item.icon];
  const tone = item.tone ?? "emerald";

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={cn("grid size-10 place-items-center rounded-xl", TONE_CLASS[tone])}>
          <Icon className="size-5" aria-hidden />
        </span>
        {item.href ? (
          <ArrowUpRight
            className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-emerald"
            aria-hidden
          />
        ) : null}
      </div>
      <p className="mt-5 font-heading text-3xl font-bold text-ink tabular-nums">{item.value}</p>
      <p className="mt-1 text-sm font-medium text-ink">{item.label}</p>
      {item.hint ? (
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.hint}</p>
      ) : null}
    </>
  );

  return (
    <motion.div variants={gridItem} className="h-full">
      {item.href ? (
        <Link
          href={item.href}
          className="group flex h-full flex-col rounded-2xl bg-card p-5 ring-1 ring-foreground/10 transition-shadow hover:shadow-md"
        >
          {body}
        </Link>
      ) : (
        <div className="flex h-full flex-col rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          {body}
        </div>
      )}
    </motion.div>
  );
}
