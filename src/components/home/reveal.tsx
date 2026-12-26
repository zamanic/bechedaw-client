import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The one scroll-reveal wrapper used across the Bechedaw storefront.
 *
 * Reveal is a pure CSS entrance scoped under `html.js`: the content paints
 * fully visible, and the entrance animation only runs once JavaScript (and
 * the `js` class) is present. With no runtime it stays fully visible; under
 * reduced motion the animation is forced off by the media query in `base.css`.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: 0 | 1 | 2 | 3;
}) {
  return (
    <div className={cn("reveal", delay ? `reveal-delay-${delay}` : null, className)}>
      {children}
    </div>
  );
}

/**
 * Consistent section heading: a title, an optional description and an
 * optional action. No eyebrow — the heading carries the section's job.
 */
export function SectionHeading({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Reveal className={cn("flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between", className)}>
      <div className="max-w-2xl">
        <h2 className="bc-h2 font-bold text-ink">{title}</h2>
        {description ? <p className="bc-body mt-4 text-muted-foreground">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  );
}
