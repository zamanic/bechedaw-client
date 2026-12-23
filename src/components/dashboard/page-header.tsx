import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Every dashboard screen opens with this block, so a heading never drifts in
 * size or spacing between the three roles.
 */
export function DashboardPageHeader({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="max-w-2xl">
        <p className="bc-eyebrow">{eyebrow}</p>
        <h1 className="bc-h2 mt-2 font-bold text-ink">{title}</h1>
        {description ? (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
