/**
 * Single source of truth for every photograph in the Bechedaw storefront.
 *
 * Imagery is generated from a scene prompt so the art direction stays in step:
 * warm daylight, real Bangladeshi marketplaces, honest product photography —
 * never glossy stock-photo cheese. Callers pass a *scene* description, never a
 * raw URL; that keeps prompts consistent and makes swapping the provider a
 * one-file change.
 */

export type ImageSize =
  | "square_hd"
  | "square"
  | "portrait_4_3"
  | "portrait_16_9"
  | "landscape_4_3"
  | "landscape_16_9";

const ENDPOINT = "https://coresg-normal.trae.ai/api/ide/v1/text_to_image";

/** Build a deterministic image URL from a scene prompt. */
export function img(prompt: string, size: ImageSize = "landscape_4_3"): string {
  return `${ENDPOINT}?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;
}

/* ------------------------------------------------------------------ */
/* Home-page category tiles                                            */
/* ------------------------------------------------------------------ */

/** Category name → scene prompt. Matches the six seeded categories. */
const TILE_PROMPT: Record<string, string> = {
  Electronics:
    "Flat lay of second-hand electronics on a warm wooden table — a laptop, a mirrorless camera and headphones — soft daylight, tidy composition, muted emerald and sand palette, honest marketplace product photography, no text",
  Furniture:
    "A mid-century wooden armchair with a woven jute cushion staged beside a small plant in a sunlit Dhaka apartment, warm natural light, calm editorial furniture photograph, no text",
  Vehicles:
    "A well-kept used motorcycle parked on a quiet tree-lined street in the morning light, shallow depth of field, realistic Bangladeshi urban backdrop, documentary vehicle photograph, no text",
  Books:
    "A stack of gently worn hardcover books on a plain desk with one open at a bookmark, soft window light, warm neutral tones, quiet reading still life, no text",
  Fashion:
    "A neatly folded silk saree in deep emerald and a linen kurta laid on a neutral surface, warm sunlight, gentle folds, editorial fashion detail photograph, no text",
  "Home Appliances":
    "A clean modern refrigerator and a washing machine in a bright tidy utility room, soft daylight, neutral palette with an emerald accent, catalogue appliance photograph, no text",
};

export const CATEGORY_TILE_IMAGE: Record<string, string> = Object.fromEntries(
  Object.entries(TILE_PROMPT).map(([name, prompt]) => [name, img(prompt, "landscape_4_3")])
);

/** Fallback tile for a category that has no committed prompt. */
export const CATEGORY_TILE_FALLBACK = img(
  "A warm flat lay of assorted second-hand marketplace goods on a sand-coloured surface, soft daylight, muted emerald accent, clean editorial still life, no text",
  "landscape_4_3"
);

export function categoryTileImage(name: string | null | undefined): string {
  return CATEGORY_TILE_IMAGE[name ?? ""] ?? CATEGORY_TILE_FALLBACK;
}

/* ------------------------------------------------------------------ */
/* Hero slides — the three-beat marketplace story                      */
/* ------------------------------------------------------------------ */

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  accent: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "browse",
    eyebrow: "Bangladesh's trusted marketplace",
    title: "Buy better, sell faster — right here at home.",
    body: "Thousands of verified listings across Electronics, Furniture, Vehicles and more. Every seller is reviewed by a Bechedaw admin before their first item goes live.",
    image: img(
      "A bright, warmly lit Bangladeshi living room where a young couple browses a marketplace on a laptop, abundant natural window light, real lived-in home, calm documentary lifestyle photograph, emerald and sand palette, no text",
      "landscape_16_9"
    ),
    alt: "A couple browsing Bechedaw listings on a laptop in a sunlit living room",
    accent: "var(--film-act-list)",
  },
  {
    id: "trust",
    eyebrow: "Verified sellers, protected buyers",
    title: "Every listing is checked before it is listed.",
    body: "Condition, price and seller identity are all reviewed up front. Track each order from placed to delivered on a single, honest timeline.",
    image: img(
      "Close up of a marketplace seller's hands carefully inspecting a refurbished camera on a clean desk, soft daylight, honest product quality-check photograph, emerald accent, no text",
      "landscape_16_9"
    ),
    alt: "A seller inspecting a refurbished camera before listing it",
    accent: "var(--film-act-trust)",
  },
  {
    id: "pay",
    eyebrow: "Secure local payments",
    title: "Pay with card or bKash. Only when it is confirmed.",
    body: "Stripe and SSLCommerz keep your money safe until an order is confirmed, and a branded receipt lands in your dashboard the moment it is paid.",
    image: img(
      "A hand holding a smartphone showing a successful payment confirmation, a warm desk with a notebook and coffee beside it, soft morning light, editorial fintech lifestyle photograph, no text",
      "landscape_16_9"
    ),
    alt: "A shopper confirming a secure payment on a phone",
    accent: "var(--film-act-deal)",
  },
];

/* ------------------------------------------------------------------ */
/* Supporting photography                                              */
/* ------------------------------------------------------------------ */

/** Story image for the About page and the seller-application panel. */
export const ABOUT_IMAGE = img(
  "Portrait of a confident Bangladeshi marketplace seller standing with folded arms in a small tidy shop packed with neatly arranged goods, warm daylight from the doorway, emerald work shirt, documentary portrait, no text",
  "portrait_4_3"
);

/** Empty-state / category-complete illustration. */
export const EMPTY_IMAGE = img(
  "A tidy empty wooden market stall with a single paper bag resting on it, soft morning light, quiet minimal composition, warm sand tones, no text",
  "landscape_4_3"
);

/**
 * Closing call-to-action backdrop. A deliberately dark, low-key image so white
 * headline copy and the outline button keep strong contrast at any crop.
 */
export const CTA_IMAGE = img(
  "A dark, moody overhead shot of a marketplace counter at night lit by a single warm lamp, packages and a ledger on the counter, deep emerald shadows, cinematic low-key photograph, no text",
  "landscape_16_9"
);
