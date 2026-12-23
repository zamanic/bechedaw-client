"use client";

import { useId, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { gridItem } from "@/lib/motion/variants";
import { formatBDT, formatCompactBDT, ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The small charts the overview dashboards share (Challenge 4 — analytics).
 *
 * Colours come from the status/chart tokens only, so both themes stay in step,
 * and every animation is switched off under `prefers-reduced-motion`.
 */

const STATUS_COLOR: Record<string, string> = {
  pending: "var(--status-pending)",
  confirmed: "var(--status-confirmed)",
  shipped: "var(--status-shipped)",
  delivered: "var(--status-delivered)",
  cancelled: "var(--status-cancelled)",
  refunded: "var(--status-refunded)",
  paid: "var(--status-paid)",
  unpaid: "var(--status-unpaid)",
  failed: "var(--status-failed)",
};

const SLICE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

/** Shared tooltip chrome — tokens only, matching the admin control room. */
const TOOLTIP_PROPS = {
  cursor: { fill: "var(--muted)" },
  contentStyle: {
    background: "var(--card)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    fontSize: 12,
    color: "var(--foreground)",
  },
  labelStyle: { color: "var(--muted-foreground)", fontWeight: 500 },
  wrapperStyle: { outline: "none" },
};

function statusColor(status: string): string {
  return STATUS_COLOR[status] ?? "var(--chart-3)";
}

function statusLabel(status: string): string {
  return ORDER_STATUS_LABEL[status as OrderStatus] ?? status;
}

export interface StatusSlice {
  status: string;
  count: number;
}

export interface CategorySlice {
  label: string;
  value: number;
}

/** One point on a trend line — a period and its total. */
export interface TrendPoint {
  label: string;
  value: number;
}

/** Status mix of an order list — only statuses that actually occur. */
export function statusSlices(orders: { status: string }[]): StatusSlice[] {
  const counts = new Map<string, number>();
  for (const order of orders) {
    counts.set(order.status, (counts.get(order.status) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count);
}

/** Totals by a label, biggest first, capped at five slices. */
export function categorySlices(
  rows: { label: string; value: number }[],
  limit = 5
): CategorySlice[] {
  const totals = new Map<string, number>();
  for (const row of rows) {
    totals.set(row.label, (totals.get(row.label) ?? 0) + row.value);
  }
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function OrderStatusDonut({
  slices,
  title,
  description,
}: {
  slices: StatusSlice[];
  title: string;
  description: string;
}) {
  const reduce = useReducedMotion();
  const total = slices.reduce((sum, slice) => sum + slice.count, 0);

  return (
    <motion.div variants={gridItem} className="h-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          {slices.length === 0 ? (
            <ChartEmpty message="Nothing to chart yet." />
          ) : (
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative h-[196px] w-full max-w-[196px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slices}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={54}
                      outerRadius={80}
                      paddingAngle={2}
                      stroke="var(--card)"
                      strokeWidth={2}
                      isAnimationActive={!reduce}
                    >
                      {slices.map((slice) => (
                        <Cell key={slice.status} fill={statusColor(slice.status)} />
                      ))}
                    </Pie>
                    <Tooltip
                      {...TOOLTIP_PROPS}
                      formatter={(value, name) => [
                        `${Number(value)} ${Number(value) === 1 ? "order" : "orders"}`,
                        statusLabel(String(name)),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div className="text-center">
                    <p className="font-heading text-2xl font-bold text-ink tabular-nums">
                      {total}
                    </p>
                    <p className="text-xs text-muted-foreground">orders</p>
                  </div>
                </div>
              </div>

              <ul className="w-full space-y-2">
                {slices.map((slice) => (
                  <li key={slice.status} className="flex items-center gap-2 text-sm">
                    <span
                      aria-hidden
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: statusColor(slice.status) }}
                    />
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">
                      {statusLabel(slice.status)}
                    </span>
                    <span className="font-medium text-ink tabular-nums">{slice.count}</span>
                    <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
                      {Math.round((slice.count / total) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

/**
 * Money/sales over time. One line, one gradient, no legend — the card title
 * already says what is being measured.
 */
export function TrendArea({
  points,
  title,
  description,
  currency = false,
  metric = "Total",
}: {
  points: TrendPoint[];
  title: string;
  description: string;
  currency?: boolean;
  metric?: string;
}) {
  const reduce = useReducedMotion();
  const gradientId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const data = useMemo(() => points, [points]);
  const total = data.reduce((sum, point) => sum + point.value, 0);

  return (
    <motion.div variants={gridItem} className="h-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          {data.length === 0 ? (
            <ChartEmpty message="Nothing to chart yet." />
          ) : (
            <>
              <p className="font-heading text-2xl font-bold text-ink tabular-nums">
                {currency ? formatBDT(total) : total.toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{metric} in this window</p>

              <div className="mt-4 h-[186px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      minTickGap={24}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    />
                    <YAxis
                      width={58}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                      tickFormatter={(value) =>
                        currency ? formatCompactBDT(Number(value)) : Number(value).toLocaleString("en-US")
                      }
                    />
                    <Tooltip
                      {...TOOLTIP_PROPS}
                      formatter={(value) => [
                        currency ? formatBDT(Number(value)) : Number(value).toLocaleString("en-US"),
                        metric,
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="var(--chart-1)"
                      strokeWidth={2}
                      fill={`url(#${gradientId})`}
                      isAnimationActive={!reduce}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function BreakdownBars({
  slices,
  title,
  description,
  currency = false,
  unit = "item",
}: {
  slices: CategorySlice[];
  title: string;
  description: string;
  currency?: boolean;
  unit?: string;
}) {
  const reduce = useReducedMotion();
  const data = useMemo(
    () => slices.map((slice) => ({ ...slice, value: Math.round(slice.value * 100) / 100 })),
    [slices]
  );

  return (
    <motion.div variants={gridItem} className="h-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          {data.length === 0 ? (
            <ChartEmpty message="Nothing to chart yet." />
          ) : (
            <div className="h-[196px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: 4, right: 16 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={104}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  />
                  <Tooltip
                    {...TOOLTIP_PROPS}
                    formatter={(value) => [
                      currency
                        ? formatBDT(Number(value))
                        : `${Number(value)} ${unit}${Number(value) === 1 ? "" : "s"}`,
                      currency ? "Amount" : unit.charAt(0).toUpperCase() + unit.slice(1),
                    ]}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} isAnimationActive={!reduce}>
                    {data.map((slice, index) => (
                      <Cell key={slice.label} fill={SLICE_COLORS[index % SLICE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

/** In-card placeholder so a chart card never renders an empty frame. */
function ChartEmpty({ message }: { message: string }) {
  return (
    <div
      className={cn(
        "flex h-[196px] flex-col items-center justify-center gap-3 rounded-xl",
        "border border-dashed border-border text-center"
      )}
    >
      <span className="grid size-10 place-items-center rounded-xl bg-emerald/10 text-emerald">
        <PieChartIcon className="size-5" aria-hidden />
      </span>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
