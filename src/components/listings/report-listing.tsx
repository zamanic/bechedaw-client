"use client";

import { useState, type FormEvent } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiPost } from "@/lib/api";
import { useRouter } from "next/navigation";

/** Live-parity muted `Report this listing` link expanding reason + Submit. */
export function ReportListing({ listingId, signedIn }: { listingId: string; signedIn: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  if (done) {
    return (
      <p className="mt-4 text-center text-xs text-slate-500">
        Thanks — your report has been sent to our moderation team.
      </p>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!signedIn) {
      router.push(`/login?redirectTo=${encodeURIComponent(`/listings/${listingId}`)}`);
      return;
    }
    if (reason.trim().length < 4) {
      setError("Please enter a short reason (at least 4 characters).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await apiPost("/api/reports", { listingId, reason: reason.trim() }, true);
      setDone(true);
      toast.success("Report submitted for review.");
    } catch (thrown) {
      const msg = thrown instanceof ApiError ? thrown.message : "Could not submit your report.";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 text-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 underline-offset-2 transition hover:text-slate-700 hover:underline"
      >
        <Flag className="size-3" aria-hidden />
        Report this listing
      </button>

      {open ? (
        <form onSubmit={submit} className="mt-3 space-y-2 rounded-2xl bg-slate-50 p-4 text-left ring-1 ring-slate-200">
          <Textarea
            value={reason}
            maxLength={400}
            rows={3}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError("");
            }}
            placeholder="Tell our moderators what is wrong with this listing..."
            className="bg-white text-sm"
          />
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" disabled={busy} className="bg-emerald text-white hover:bg-emerald/90">
              {busy ? "Submitting..." : "Submit"}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
