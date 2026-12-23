"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  Layers,
  LayoutDashboard,
  Package,
  PlusCircle,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tags,
  Users,
} from "lucide-react";

import type { NavLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

/**
 * The dashboard rail. One item per `DASHBOARD_NAV` entry for the signed-in
 * role — the list is built on the server, so a role can never grow a link it
 * should not see by editing a page.
 */

const ICONS: Record<string, typeof LayoutDashboard> = {
  Overview: LayoutDashboard,
  "My Orders": Package,
  Wishlist: Heart,
  "My Reviews": Star,
  "Become a Seller": Store,
  Profile: Settings,
  "My Listings": Layers,
  "Create Listing": PlusCircle,
  "My Sales": ShoppingBag,
  "My Purchases": Receipt,
  Users: Users,
  Sellers: ShieldCheck,
  Listings: Layers,
  Categories: Tags,
  Orders: Package,
  Transactions: Receipt,
  Reviews: Star,
  "Application status": ShieldCheck,
};

/** Exact match for a section root (`/dashboard/user`), prefix match below it. */
function isActive(pathname: string, href: string): boolean {
  if (/^\/dashboard\/(user|seller|admin)$/.test(href)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardRail({ items }: { items: NavLink[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard sections" className="-mx-4 px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = ICONS[item.label] ?? LayoutDashboard;
          return (
            <li key={item.href} className="shrink-0 lg:shrink">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-tint text-emerald"
                    : "text-muted-foreground hover:bg-muted hover:text-ink"
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
