"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Flag, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ApiError, apiGet, apiPatch } from "@/lib/api";
import { formatDate } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ReportItem {
  id: string;
  listingId: string;
  listingTitle: string;
  reporterName: string;
  reason: string;
  status: "pending" | "resolved" | "dismissed";
  createdAt: string | null;
}

type StatusFilter = "all" | "pending" | "resolved" | "dismissed";

/** Admin dashboard → Reports tab (`/api/reports`). */
export function AdminReportsPanel() {
  const [filter, setFilter] = useState<StatusFilter>("pending");
  const [items, setItems] = useState<ReportItem[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const suffix = filter === "all" ? "" : `?status=${filter}`;
      const data = await apiGet<{ data: ReportItem[]; pendingCount: number }>(
        `/api/reports${suffix}`,
        true
      );
      setItems(data?.data ?? []);
      setPendingCount(data?.pendingCount ?? 0);
      setError("");
    } catch (thrown) {
      setError(thrown instanceof ApiError ? thrown.message : "Could not load reports.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    let cancelled = false;
    const suffix = filter === "all" ? "" : `?status=${filter}`;
    apiGet<{ data: ReportItem[]; pendingCount: number }>(`/api/reports${suffix}`, true)
      .then((data) => {
        if (cancelled) return;
        setItems(data?.data ?? []);
        setPendingCount(data?.pendingCount ?? 0);
        setError("");
        setLoading(false);
      })
      .catch((thrown: unknown) => {
        if (cancelled) return;
        setError(thrown instanceof ApiError ? thrown.message : "Could not load reports.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filter]);

  async function setStatus(id: string, status: "resolved" | "dismissed") {
    setBusyId(id);
    try {
      await apiPatch(`/api/reports/${id}`, { status }, true);
      toast.success(status === "resolved" ? "Report marked resolved." : "Report dismissed.");
      await load();
    } catch (thrown) {
      toast.error(thrown instanceof ApiError ? thrown.message : "Could not update the report.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["pending", "all", "resolved", "dismissed"] as StatusFilter[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setLoading(true);
                setFilter(s);
              }}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                filter === s
                  ? "bg-emerald text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-emerald"
              )}
            >
              {s === "pending" ? `Pending (${pendingCount})` : s}
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setLoading(true);
            void load();
          }}
          className="gap-1.5"
        >
          <RotateCcw className="size-3.5" /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200/70" />
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-200/70">
          <Flag className="mx-auto size-8 text-slate-300" aria-hidden />
          <p className="mt-3 font-semibold text-slate-800">No {filter === "all" ? "" : filter} reports</p>
          <p className="mt-1 text-sm text-slate-500">
            Reports submitted from a listing&apos;s &ldquo;Report this listing&rdquo; form appear here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((report) => (
            <li key={report.id} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/70">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/listings/${report.listingId}`}
                    className="font-semibold text-slate-900 hover:text-emerald"
                  >
                    {report.listingTitle || "Listing"}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Reported by {report.reporterName || "a member"} · {formatDate(report.createdAt)}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                    report.status === "pending" && "bg-amber-50 text-amber-700",
                    report.status === "resolved" && "bg-emerald-50 text-emerald-700",
                    report.status === "dismissed" && "bg-slate-100 text-slate-600"
                  )}
                >
                  {report.status}
                </span>
              </div>
              <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">
                {report.reason}
              </p>
              {report.status === "pending" ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    disabled={busyId === report.id}
                    onClick={() => void setStatus(report.id, "resolved")}
                    className="bg-emerald text-white hover:bg-emerald/90"
                  >
                    Mark resolved
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === report.id}
                    onClick={() => void setStatus(report.id, "dismissed")}
                  >
                    Dismiss
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
