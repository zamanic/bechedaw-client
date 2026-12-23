"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { gridParent, viewportOnce } from "@/lib/motion/variants";
import { cn } from "@/lib/utils";

/**
 * Dashboard KPI/chart grids stagger in once. Cards inside carry
 * `variants={gridItem}`, so the whole row reads as one movement instead of
 * eight separate ones. Reduced motion renders the settled state outright.
 */
export function StaggerGrid({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      variants={gridParent}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
