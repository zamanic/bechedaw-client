/**
 * Bechedaw shared vocabulary — the one place where the API contract's enums,
 * document shapes, display labels and badge colours live.
 *
 * Mirrors `bechedaw-server/lib/validate.js` and the route `shape()` helpers.
 * Nothing in the app may invent a status, condition or colour outside this file.
 */

/* ------------------------------------------------------------------ */
/* Enums (identical strings live in bechedaw-server/lib/validate.js)   */
/* ------------------------------------------------------------------ */

export const ROLES = ["admin", "user", "seller"] as const;
export type Role = (typeof ROLES)[number];

export const CONDITIONS = ["new", "like-new", "used", "refurbished"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["unpaid", "paid", "failed", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const LISTING_STATUSES = ["pending", "approved", "rejected", "sold", "active"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const APPLICATION_STATUSES = ["pending", "approved", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "listing_approved",
  "listing_rejected",
  "seller_approved",
  "seller_rejected",
  "order_placed",
  "payment_success",
  "order_status",
  "price_drop",
  "review",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** Bangladesh market locations used by the seed + listing form. */
export const BD_LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Cox's Bazar",
] as const;
export type BdLocation = (typeof BD_LOCATIONS)[number];

/** The six seeded marketplace categories (fallback when the API is offline). */
export const SEED_CATEGORIES = [
  "Electronics",
  "Furniture",
  "Vehicles",
  "Books",
  "Fashion",
  "Home Appliances",
] as const;

export const SORT_OPTIONS = ["newest", "price-asc", "price-desc", "popular"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

/* ------------------------------------------------------------------ */
/* Pagination envelope — `{ data, pagination }` (validate.js `paginate`) */
/* ------------------------------------------------------------------ */

export interface Pagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
}

export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
}

/* ------------------------------------------------------------------ */
/* Documents (exact `shape()` output from the Express routes)          */
/* ------------------------------------------------------------------ */

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount: number;
  createdAt: string | null;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  images: string[];
  image: string;
  price: number;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  condition: Condition;
  location: string;
  tags: string[];
  specs: Record<string, string>;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  sellerId: string;
  sellerName: string;
  sellerImage: string;
  createdAt: string | null;
  updatedAt: string | null;
  /** Only present for the owner / admin view. */
  isDeleted?: boolean;
  rejectionReason?: string;
}

export interface ListingSeller {
  id: string;
  name: string;
  image: string;
  businessName: string;
  verified: boolean;
  memberSince: string | null;
}

export interface ListingReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string | null;
}

export interface ListingDetail {
  listing: Listing;
  seller: ListingSeller | null;
  rating: { average: number; count: number };
  reviews: ListingReview[];
}

export interface ListingSnapshot {
  title?: string;
  image?: string;
  price?: number;
  condition?: Condition;
  categoryName?: string;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  note: string;
  at: string;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  sellerId: string;
  sellerName: string;
  listingId: string;
  listingSnapshot: ListingSnapshot;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: string;
  note: string;
  timeline: OrderTimelineEntry[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface OrderPayment {
  id: string;
  method: string;
  status: string;
  transactionId: string;
  amount: number;
  paidAt: string | null;
}

export interface OrderDetail {
  order: Order;
  payment: OrderPayment | null;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  transactionId: string;
  buyerId?: string | null;
  buyerName?: string;
  sellerId?: string | null;
  sellerName?: string;
  paidAt: string | null;
  createdAt: string | null;
}

export interface Review {
  id: string;
  orderId: string;
  listingId: string;
  rating: number;
  comment: string;
  buyerId: string;
  buyerName: string;
  buyerImage: string;
  createdAt: string | null;
}

export interface SellerApplication {
  id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: ApplicationStatus;
  reviewNote: string;
  createdAt: string | null;
  reviewedAt: string | null;
}

export interface Me {
  id: string;
  name: string;
  email: string;
  image: string;
  role: Role;
  sellerStatus: ApplicationStatus | null;
  phone: string;
  address: string;
  businessName: string;
  businessDescription: string;
  isBanned: boolean;
  wishlistCount: number;
  createdAt: string | null;
}

export type AdminUser = Omit<
  Me,
  "phone" | "address" | "businessDescription" | "wishlistCount"
>;

export interface AdminUserDetail {
  user: AdminUser & { phone: string; address: string; businessDescription: string };
  activity: {
    listings: number;
    purchases: number;
    sales: number;
    totalSpend: number;
    reviewsReceived: number;
  };
}

export interface AdminOrderRow {
  id: string;
  buyerName: string;
  buyerEmail: string;
  sellerName: string;
  title: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string | null;
}

export interface AdminReviewRow {
  id: string;
  rating: number;
  comment: string;
  buyerName: string;
  listingId: string;
  createdAt: string | null;
}

export interface WishlistItem {
  id: string;
  title: string;
  image: string;
  price: number;
  condition: Condition;
  location: string;
  status: ListingStatus;
  categoryName: string;
  savedPrice: number;
  priceDrop: boolean;
  dropAmount: number;
}

export interface SellerStorefront {
  seller: {
    id: string;
    name: string;
    image: string;
    businessName: string;
    businessDescription: string;
    createdAt: string | null;
  };
  rating: { average: number; count: number };
  listings: {
    id: string;
    title: string;
    image: string;
    price: number;
    condition: Condition;
    location: string;
    views: number;
    categoryName: string;
    isFeatured: boolean;
  }[];
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string | null;
}

/* ------------------------------------------------------------------ */
/* Analytics (Challenge 4 — every number computed by MongoDB)          */
/* ------------------------------------------------------------------ */

export interface StatusCount {
  status: string;
  count: number;
}

export interface AdminAnalytics {
  scope: "admin";
  generatedAt: string;
  totals: {
    users: number;
    sellersApproved: number;
    sellersPending: number;
    bannedUsers: number;
    listingsTotal: number;
    listingsActive: number;
    listingsPending: number;
    listingsSold?: number;
    pendingSellerApplications?: number;
    orders: number;
    paidOrders: number;
    revenue: number;
    avgOrderValue: number;
    avgRating: number;
    reviewCount: number;
    pendingReports?: number;
  };
  ordersByStatus: StatusCount[];
  revenueTrend: { date: string; revenue: number; orders: number }[];
  monthly: { month: string; revenue: number; orders: number }[];
  monthlyOrders?: { month: string; orders: number; revenue: number }[];
  monthlyListings?: { month: string; listings: number }[];
  listingsByStatus?: StatusCount[];
  sellerApplications?: {
    byStatus: StatusCount[];
    monthly: { month: string; submitted: number; approved: number; rejected: number }[];
  };
  topSellers: { sellerId: string; name: string; revenue: number; orders: number }[];
  categoryBreakdown: { category: string; listings: number; views: number; avgPrice: number }[];
  topViewed: { id: string; title: string; views: number; price: number; categoryName: string }[];
}

export interface SellerAnalytics {
  scope: "seller";
  generatedAt: string;
  totals: {
    listingsTotal: number;
    listingsActive: number;
    listingsPending: number;
    listingsSold?: number;
    pendingShipments?: number;
    totalViews: number;
    orders: number;
    revenue: number;
    avgRating: number;
    reviewCount: number;
  };
  ordersByStatus: StatusCount[];
  revenueTrend: { date: string; revenue: number; orders: number }[];
  listingsByStatus?: StatusCount[];
  monthlyRevenue?: { month: string; revenue: number; orders: number }[];
  topBuyers: { buyerId: string; name: string; orders: number; spend: number }[];
  statusCounts: StatusCount[];
  topListings: { id: string; title: string; views: number; price: number; status: ListingStatus }[];
}

export interface UserAnalytics {
  scope: "user";
  generatedAt: string;
  totals: {
    orders: number;
    totalSpend: number;
    reviewsWritten: number;
    wishlistCount: number;
  };
  ordersByStatus: StatusCount[];
  spendTrend: { date: string; spend: number; orders: number }[];
  monthly: { month: string; spend: number; orders: number }[];
  recentOrders: {
    id: string;
    title: string;
    amount: number;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    createdAt: string | null;
  }[];
}

/* ------------------------------------------------------------------ */
/* Display maps — labels + badge colours (one palette everywhere)      */
/* ------------------------------------------------------------------ */

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrator",
  user: "Buyer",
  seller: "Seller",
};

export const CONDITION_LABEL: Record<Condition, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

export const CONDITION_CLASS: Record<Condition, string> = {
  new: "bg-condition-new/12 text-condition-new ring-condition-new/25",
  "like-new": "bg-condition-like-new/12 text-condition-like-new ring-condition-like-new/25",
  used: "bg-condition-used/12 text-condition-used ring-condition-used/25",
  refurbished: "bg-condition-refurbished/12 text-condition-refurbished ring-condition-refurbished/25",
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const ORDER_STATUS_CLASS: Record<OrderStatus, string> = {
  pending: "bg-status-pending/12 text-status-pending ring-status-pending/25",
  confirmed: "bg-status-confirmed/12 text-status-confirmed ring-status-confirmed/25",
  shipped: "bg-status-shipped/12 text-status-shipped ring-status-shipped/25",
  delivered: "bg-status-delivered/12 text-status-delivered ring-status-delivered/25",
  cancelled: "bg-status-cancelled/12 text-status-cancelled ring-status-cancelled/25",
  refunded: "bg-status-refunded/12 text-status-refunded ring-status-refunded/25",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

export const PAYMENT_STATUS_CLASS: Record<PaymentStatus, string> = {
  unpaid: "bg-status-unpaid/12 text-status-unpaid ring-status-unpaid/25",
  paid: "bg-status-paid/12 text-status-paid ring-status-paid/25",
  failed: "bg-status-failed/12 text-status-failed ring-status-failed/25",
  refunded: "bg-status-refunded/12 text-status-refunded ring-status-refunded/25",
};

export const LISTING_STATUS_LABEL: Record<ListingStatus, string> = {
  pending: "In review",
  approved: "Approved",
  rejected: "Rejected",
  sold: "Sold",
  active: "Live",
};

export const LISTING_STATUS_CLASS: Record<ListingStatus, string> = {
  pending: "bg-status-pending/12 text-status-pending ring-status-pending/25",
  approved: "bg-status-delivered/12 text-status-delivered ring-status-delivered/25",
  rejected: "bg-status-failed/12 text-status-failed ring-status-failed/25",
  sold: "bg-status-cancelled/12 text-status-cancelled ring-status-cancelled/25",
  active: "bg-status-delivered/12 text-status-delivered ring-status-delivered/25",
};

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  pending: "Under review",
  approved: "Approved",
  rejected: "Rejected",
};

export const APPLICATION_STATUS_CLASS: Record<ApplicationStatus, string> = {
  pending: "bg-status-pending/12 text-status-pending ring-status-pending/25",
  approved: "bg-status-paid/12 text-status-paid ring-status-paid/25",
  rejected: "bg-status-failed/12 text-status-failed ring-status-failed/25",
};

/** Category name → tint token. Unknown names fall back to emerald. */
const CATEGORY_TINT_MAP: Record<string, string> = {
  Electronics: "bg-tint-electronics",
  Furniture: "bg-tint-furniture",
  Vehicles: "bg-tint-vehicles",
  Books: "bg-tint-books",
  Fashion: "bg-tint-fashion",
  "Home Appliances": "bg-tint-appliances",
};

export function categoryTint(name: string | null | undefined): string {
  return CATEGORY_TINT_MAP[name ?? ""] ?? "bg-emerald-tint";
}

/** Display name → URL slug, matching the slugs the API filters on. */
const CATEGORY_SLUG_MAP: Record<string, string> = {
  Electronics: "electronics",
  Furniture: "furniture",
  Vehicles: "vehicles",
  Books: "books",
  Fashion: "fashion",
  "Home Appliances": "home-appliances",
};

export function categorySlug(name: string | null | undefined): string {
  const key = name ?? "";
  return CATEGORY_SLUG_MAP[key] ?? key.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** The linear order shown by an order's timeline tracker. */
export const ORDER_TRACKER_STEPS: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"];

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

/** Bangladeshi taka, grouped, no decimals — `৳ 28,500`. */
export function formatBDT(value: number | null | undefined): string {
  const amount = typeof value === "number" && Number.isFinite(value) ? value : 0;
  return `৳ ${amount.toLocaleString("en-US")}`;
}

export function formatCompactBDT(value: number | null | undefined): string {
  const amount = typeof value === "number" && Number.isFinite(value) ? value : 0;
  if (amount >= 10_000_000) return `৳ ${(amount / 10_000_000).toFixed(1)}Cr`;
  if (amount >= 100_000) return `৳ ${(amount / 100_000).toFixed(1)}L`;
  if (amount >= 1_000) return `৳ ${(amount / 1_000).toFixed(1)}k`;
  return `৳ ${amount}`;
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Short human-readable reference for an order (`#BD-8F21`). */
export function orderCode(id: string | null | undefined): string {
  const tail = (id ?? "").replace(/[^a-z0-9]/gi, "").slice(-4).toUpperCase();
  return `BD-${tail.padStart(4, "0")}`;
}

/** Initials used by avatar fallbacks. */
export function initials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
