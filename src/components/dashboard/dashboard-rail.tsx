"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import type { NavLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** Text-only dashboard navigation matching live's `?tab=` query routes. */
export function DashboardRail({ items }: { items: NavLink[] }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "overview";

  function isActive(href: string): boolean {
    const [base, query] = href.split("?");
    const tab = query ? new URLSearchParams(query).get("tab") : null;

    if (pathname === base) return tab ? tab === currentTab : !searchParams.get("tab");
    // Legacy sub-routes (e.g. /dashboard/admin/users) still resolve — highlight their tab.
    if (tab && pathname.startsWith(`${base}/`)) {
      const segment = pathname.slice(base.length + 1).split("/")[0];
      const map: Record<string, string> = {
        users: "users",
        sellers: "applications",
        listings: "listings",
        categories: "categories",
        orders: "orders",
        transactions: "payments",
        reviews: "reviews",
        profile: "profile",
        sales: "orders",
        purchases: "purchases",
        wishlist: "wishlist",
        "become-seller": "seller",
        create: "new",
      };
      return map[segment] === tab;
    }
    return false;
  }

  return (
    <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-0.5 lg:overflow-visible">
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <li key={item.href} className="shrink-0 lg:shrink">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "block whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#e8f2ed] font-semibold text-emerald-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
