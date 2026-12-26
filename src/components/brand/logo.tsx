import Link from "next/link";
import { ShoppingBag } from "lucide-react";

/**
 * Bechedaw.com brand logo: emerald shopping-bag mark + full website name
 * `Bechedaw.com` (per Assignment-10 navbar & footer logo requirement).
 */
export function Logo({
  className = "",
  href = "/",
  showWord = true,
  tone = "ink",
}: {
  className?: string;
  href?: string | null;
  showWord?: boolean;
  tone?: "ink" | "light";
}) {
  const mark = (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald text-on-emerald shadow-sm shadow-emerald/20">
        <ShoppingBag className="size-4.5" strokeWidth={2.5} aria-hidden />
      </span>
      {showWord ? (
        <span
          className={`font-heading text-2xl font-bold tracking-tight ${
            tone === "light" ? "text-white" : "text-ink"
          }`}
        >
          Bechedaw<span className={tone === "light" ? "text-emerald-bright" : "text-emerald"}>.com</span>
        </span>
      ) : null}
    </span>
  );

  if (!href) return mark;

  return (
    <Link
      href={href}
      aria-label="Bechedaw.com home"
      className="inline-flex items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {mark}
    </Link>
  );
}
