import type { Role } from "@/lib/types";

/** Where a signed-in user lands when they open "Dashboard". */
export function dashboardPathFor(role: Role | null | undefined): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

/**
 * The one profile page, reachable by every role (`/dashboard/profile`).
 * A single implementation keeps the account form from drifting three ways.
 */
export const PROFILE_PATH = "/dashboard/profile";

export interface NavLink {
  label: string;
  href: string;
}

/** Public top-level navigation (Assignment 10 §1: Home, Browse Listings, Categories, About Us, Contact). */
export const PUBLIC_NAV: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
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

/** Role-scoped dashboard rail. */
export const DASHBOARD_NAV: Record<Role, NavLink[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user" },
    { label: "My Orders", href: "/dashboard/user/orders" },
    { label: "Wishlist", href: "/dashboard/user/wishlist" },
    { label: "My Reviews", href: "/dashboard/user/reviews" },
    { label: "Become a Seller", href: "/dashboard/user/become-seller" },
    { label: "Profile", href: PROFILE_PATH },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller" },
    { label: "My Listings", href: "/dashboard/seller/listings" },
    { label: "Create Listing", href: "/dashboard/seller/listings/create" },
    { label: "My Sales", href: "/dashboard/seller/sales" },
    { label: "My Purchases", href: "/dashboard/seller/purchases" },
    { label: "Profile", href: PROFILE_PATH },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin" },
    { label: "Users", href: "/dashboard/admin/users" },
    { label: "Sellers", href: "/dashboard/admin/sellers" },
    { label: "Listings", href: "/dashboard/admin/listings" },
    { label: "Categories", href: "/dashboard/admin/categories" },
    { label: "Orders", href: "/dashboard/admin/orders" },
    { label: "Transactions", href: "/dashboard/admin/transactions" },
    { label: "Reviews", href: "/dashboard/admin/reviews" },
  ],
};

/** True when `href` is the active route for `pathname` (exact for "/", prefix otherwise). */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
