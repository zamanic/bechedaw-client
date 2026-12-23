import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The pager every dashboard list shares.
 *
 * `basePath` is the current URL *without* a `page` param — the server page
 * builds it from what it actually queried with, so paging can never drop a
 * filter. It stays a server component on purpose: no hooks, no client bundle.
 */
function pageItems(current: number, total: number): (number | "gap")[] {
  const items: (number | "gap")[] = [];
  for (let page = 1; page <= total; page += 1) {
    if (page === 1 || page === total || Math.abs(page - current) <= 1) {
      items.push(page);
    } else if (items[items.length - 1] !== "gap") {
      items.push("gap");
    }
  }
  return items;
}

export function DashboardPagination({
  page,
  totalPages,
  basePath,
  label = "Pages",
  className,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  label?: string;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number): string => {
    const [path, search] = basePath.split("?");
    const params = new URLSearchParams(search ?? "");
    if (target > 1) params.set("page", String(target));
    else params.delete("page");
    const query = params.toString();
    return query ? `${path}?${query}` : path;
  };

  return (
    <nav
      aria-label={label}
      className={cn("flex flex-col items-center gap-4 sm:flex-row sm:justify-between", className)}
    >
      <p className="text-sm text-muted-foreground">
        Page <span className="font-medium text-ink">{page}</span> of {totalPages}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Step href={page > 1 ? href(page - 1) : null} dir="prev" />

        {pageItems(page, totalPages).map((item, index) =>
          item === "gap" ? (
            <span
              key={`gap-${index}`}
              aria-hidden
              className="select-none px-1 text-sm text-muted-foreground"
            >
              …
            </span>
          ) : (
            <Link
              key={item}
              href={href(item)}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                buttonVariants({ variant: item === page ? "default" : "outline", size: "icon-sm" })
              )}
            >
              {item}
            </Link>
          )
        )}

        <Step href={page < totalPages ? href(page + 1) : null} dir="next" />
      </div>
    </nav>
  );
}

function Step({ href, dir }: { href: string | null; dir: "prev" | "next" }) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  const label = dir === "prev" ? "Previous page" : "Next page";
  const classes = buttonVariants({ variant: "outline", size: "icon-sm" });

  if (!href) {
    return (
      <span aria-disabled="true" className={cn(classes, "pointer-events-none opacity-50")}>
        <Icon />
        <span className="sr-only">{label}</span>
      </span>
    );
  }

  return (
    <Link href={href} className={classes}>
      <Icon />
      <span className="sr-only">{label}</span>
    </Link>
  );
}
