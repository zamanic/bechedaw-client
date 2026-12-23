"use client";

import { useState } from "react";
import { toast } from "sonner";
import { GitCompareArrows } from "lucide-react";

import { Button } from "@/components/ui/button";
import { COMPARE_MAX, toggleCompare, useCompare, type CompareEntry } from "@/lib/compare-store";
import { cn } from "@/lib/utils";

/**
 * "Add to compare" control for the listing detail page. The tray itself lives
 * in the root layout, so a visitor can line up two or three listings while
 * navigating between them.
 */
export function CompareButton({ entry, className }: { entry: CompareEntry; className?: string }) {
  const items = useCompare();
  const [busy, setBusy] = useState(false);
  const active = items.some((item) => item.id === entry.id);

  function toggle() {
    setBusy(true);
    try {
      const result = toggleCompare(entry);
      if (result === "added") {
        toast.success("Added to compare.", {
          description: `Open the tray at the bottom of the screen to see ${items.length + 1} listing${
            items.length + 1 === 1 ? "" : "s"
          } side by side.`,
        });
      } else if (result === "removed") {
        toast.success("Removed from compare.");
      } else {
        toast.error(`You can compare up to ${COMPARE_MAX} listings at a time.`, {
          description: "Remove one from the tray to make room.",
        });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={toggle}
      disabled={busy}
      aria-pressed={active}
      className={cn("w-full", className)}
    >
      <GitCompareArrows className={active ? "text-emerald" : undefined} aria-hidden />
      {active ? "In compare tray" : "Add to compare"}
    </Button>
  );
}
