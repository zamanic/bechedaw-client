import type { Role } from "@/lib/types";

/** Where a signed-in user lands when they open "Dashboard". */
export function dashboardPathFor(role: Role | null | undefined): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

/** Shared profile tab inside each role's dashboard shell. */
export const PROFILE_PATH = "/dashboard/profile";

export interface NavLink {
  label: string;
  href: string;
}

/** Public navigation matching the live reference header. */
export const PUBLIC_NAV: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/#categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** The six seeded categories shown in the footer and home category grid. */
export const FOOTER_CATEGORIES: string[] = [
  "Electronics",
  "Furniture",
  "Vehicles",
  "Books",
  "Fashion",
  "Home Appliances",
];

/** Role-scoped dashboard navigation using the live `?tab=` structure. */
export const DASHBOARD_NAV: Record<Role, NavLink[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user?tab=overview" },
    { label: "My orders", href: "/dashboard/user?tab=orders" },
    { label: "Payments", href: "/dashboard/user?tab=payments" },
    { label: "Wishlist", href: "/dashboard/user?tab=wishlist" },
    { label: "My reviews", href: "/dashboard/user?tab=reviews" },
    { label: "Profile", href: "/dashboard/user?tab=profile" },
    { label: "Become a seller", href: "/dashboard/user?tab=seller" },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller?tab=overview" },
    { label: "My listings", href: "/dashboard/seller?tab=listings" },
    { label: "Create listing", href: "/dashboard/seller?tab=new" },
    { label: "My sales", href: "/dashboard/seller?tab=orders" },
    { label: "My purchases", href: "/dashboard/seller?tab=purchases" },
    { label: "Earnings", href: "/dashboard/seller?tab=earnings" },
    { label: "Reviews", href: "/dashboard/seller?tab=reviews" },
    { label: "Profile", href: "/dashboard/seller?tab=profile" },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin?tab=overview" },
    { label: "Users", href: "/dashboard/admin?tab=users" },
    { label: "Sellers", href: "/dashboard/admin?tab=sellers" },
    { label: "Listings", href: "/dashboard/admin?tab=listings" },
    { label: "Categories", href: "/dashboard/admin?tab=categories" },
    { label: "Orders", href: "/dashboard/admin?tab=orders" },
    { label: "Payments", href: "/dashboard/admin?tab=payments" },
    { label: "Reviews", href: "/dashboard/admin?tab=reviews" },
    { label: "Reports", href: "/dashboard/admin?tab=reports" },
    { label: "Profile", href: "/dashboard/admin?tab=profile" },
  ],
};

/** True when `href` is the active route for `pathname` (used by header links). */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#") || href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
