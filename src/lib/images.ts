/**
 * Single source of truth for every storefront photograph that is not stored on
 * a database row.
 *
 * The files live in `public/images/` and are served from the web root, so every
 * value here is a root-relative path that works in dev, preview and production
 * without depending on an external image generator.
 */

const ROOT = "/images";

/* ------------------------------------------------------------------ */
/* Home-page category tiles                                            */
/* ------------------------------------------------------------------ */

/** Category name → local tile in `public/images/categories/`. */
const CATEGORY_TILE_IMAGE: Record<string, string> = {
  Electronics: `${ROOT}/categories/electronics.jpg`,
  Furniture: `${ROOT}/categories/furniture.jpg`,
  Vehicles: `${ROOT}/categories/vehicles.jpg`,
  Books: `${ROOT}/categories/books.jpg`,
  Fashion: `${ROOT}/categories/fashion.jpg`,
  "Home Appliances": `${ROOT}/categories/home-appliances.jpg`,
};

export const CATEGORY_TILE_IMAGES = CATEGORY_TILE_IMAGE;

/** Fallback tile for a category that has no committed photograph. */
export const CATEGORY_TILE_FALLBACK = `${ROOT}/categories/fallback.jpg`;

export function categoryTileImage(name: string | null | undefined): string {
  return CATEGORY_TILE_IMAGE[name ?? ""] ?? CATEGORY_TILE_FALLBACK;
}

/* ------------------------------------------------------------------ */
/* Home hero photograph                                                */
/* ------------------------------------------------------------------ */

/** Rotating hero photographs — first image paints identically on server and client. */
export const HERO_SLIDES = [
  { src: `${ROOT}/hero/browse.jpg`, alt: "A couple browsing Bechedaw listings on a laptop in a sunlit living room" },
  { src: `${ROOT}/hero/trust.jpg`, alt: "A seller and a buyer shaking hands over a Bechedaw delivery" },
  { src: `${ROOT}/hero/pay.jpg`, alt: "Payment confirmation appearing on a phone beside a receipt" },
] as const;

/* ------------------------------------------------------------------ */
/* Supporting photography                                              */
/* ------------------------------------------------------------------ */

/** Story image for the About page and the seller-application panel. */
export const ABOUT_IMAGE = `${ROOT}/about.jpg`;

/** Empty-state / category-complete illustration. */
export const EMPTY_IMAGE = `${ROOT}/empty.jpg`;

/**
 * Closing call-to-action backdrop. A deliberately dark, low-key image so white
 * headline copy and the outline button keep strong contrast at any crop.
 */
export const CTA_IMAGE = `${ROOT}/cta.jpg`;
