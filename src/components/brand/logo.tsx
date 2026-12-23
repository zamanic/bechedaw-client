import Link from "next/link";
import { ShoppingBag } from "lucide-react";

/**
 * Bechedaw wordmark. The emerald tile + shopping bag is the only logo lockup
 * in the product — header, footer and auth screens all render this component.
 * "Bechedaw" reads as "beche daw" — Bangla for "sell it".
 */
export function Logo({
  className = "",
  href = "/",
  showWord = true,
  tone = "ink",
}: {
  className?: string;
  /** Pass `null` to render the mark without a link. */
  href?: string | null;
  showWord?: boolean;
  tone?: "ink" | "light";
}) {
  const mark = (
    <span className={`flex items-center gap-2 ${className}`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald text-on-emerald shadow-sm shadow-emerald/30">
        <ShoppingBag className="size-4" strokeWidth={2.5} />
      </span>
      {showWord ? (
        <span
          className={`font-heading text-lg font-bold tracking-tight ${
            tone === "light" ? "text-white" : "text-ink"
          }`}
        >
          Beche<span className="text-amber">daw</span>
        </span>
      ) : null}
    </span>
  );

  if (!href) return mark;

  return (
    <Link
      href={href}
      aria-label="Bechedaw home"
      className="inline-flex items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {mark}
    </Link>
  );
}
