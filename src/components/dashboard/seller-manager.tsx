"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { ApiError, apiPatch } from "@/lib/api";
import type { ApplicationStatus } from "@/lib/types";

const REVIEW_NOTE_MAX = 240;

/**
 * The administrator's decision on a "Become a Seller" application. Approving
 * flips the account to `role: "seller"` with `sellerStatus: "approved"`; the
 * applicant is notified either way, with the reviewer's note inside a rejection.
 */
export function SellerApplicationActions({
  applicationId,
  applicantName,
  businessName,
  status,
}: {
  applicationId: string;
  applicantName: string;
  businessName: string;
  status: ApplicationStatus;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function approve(): Promise<void> {
    setBusy(true);
    try {
      await apiPatch(`/api/seller-applications/${applicationId}`, { approve: true }, true);
      toast.success(`${applicantName || businessName} is now an approved seller.`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not approve that application.");
    } finally {
      setBusy(false);
    }
  }

  async function reject(note: string): Promise<boolean> {
    try {
      await apiPatch(
        `/api/seller-applications/${applicationId}`,
        { approve: false, reviewNote: note.slice(0, REVIEW_NOTE_MAX) },
        true
      );
      toast.success("Application rejected. The applicant can revise and apply again.");
      router.refresh();
      return true;
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not reject that application.");
      return false;
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "approved" ? (
        <Button size="sm" onClick={approve} disabled={busy} className="gap-1.5">
          {busy ? <Spinner /> : <BadgeCheck aria-hidden />}
          Approve seller
        </Button>
      ) : null}

      {status !== "rejected" ? (
        <ConfirmDialog
          triggerLabel="Reject"
          triggerVariant="destructive"
          title={`Reject ${applicantName || businessName}?`}
          description="The account keeps its buyer access but cannot publish listings. Your note is sent to the applicant so they know what to fix."
          confirmLabel="Reject application"
          cancelLabel="Leave it pending"
          destructive
          withNote
          noteLabel="Reason (sent to the applicant)"
          notePlaceholder="e.g. The uploaded document is unreadable — please upload a clearer photo."
          noteMaxLength={REVIEW_NOTE_MAX}
          onConfirm={reject}
        />
      ) : null}
    </div>
  );
}
