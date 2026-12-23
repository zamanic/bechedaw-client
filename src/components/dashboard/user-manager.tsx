"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { ApiError, apiPatch } from "@/lib/api";
import type { Role } from "@/lib/types";

/**
 * The administrator's leverage over one account: suspend it, reinstate it, or
 * promote a buyer straight to an approved seller (which is the same write the
 * application queue makes, so the two paths cannot disagree).
 *
 * The API refuses to let an administrator ban their own account, and that
 * message is surfaced verbatim rather than swallowed.
 */
export function UserActions({
  userId,
  name,
  role,
  isBanned,
}: {
  userId: string;
  name: string;
  role: Role;
  isBanned: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const isAdmin = role === "admin";

  async function setBanned(next: boolean): Promise<boolean> {
    try {
      await apiPatch(`/api/admin/users/${userId}/ban`, { isBanned: next }, true);
      toast.success(next ? `${name} has been suspended.` : `${name} can use Bechedaw again.`);
      router.refresh();
      return true;
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not update that account.");
      return false;
    }
  }

  async function promote(): Promise<void> {
    setBusy(true);
    try {
      await apiPatch(`/api/admin/users/${userId}/promote`, {}, true);
      toast.success(`${name} is now an approved seller.`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not promote that account.");
    } finally {
      setBusy(false);
    }
  }

  if (isAdmin) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden />
        Administrators are never suspended.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {role !== "seller" ? (
        <Button size="sm" variant="outline" onClick={promote} disabled={busy} className="gap-1.5">
          {busy ? <Spinner /> : <UserCheck aria-hidden />}
          Make seller
        </Button>
      ) : null}

      {isBanned ? (
        <ConfirmDialog
          triggerLabel="Reinstate"
          title={`Restore ${name}?`}
          description="The account can buy, sell and review again immediately. Nothing was deleted while it was suspended."
          confirmLabel="Restore account"
          onConfirm={() => setBanned(false)}
        />
      ) : (
        <ConfirmDialog
          triggerLabel="Suspend"
          triggerVariant="destructive"
          title={`Suspend ${name}?`}
          description="The account is blocked from buying, selling and reviewing. Existing orders and listings stay exactly as they are, so nothing is lost if you reverse this."
          confirmLabel="Suspend account"
          destructive
          onConfirm={() => setBanned(true)}
        />
      )}

      {isBanned ? (
        <span className="flex items-center gap-1.5 text-xs text-status-failed">
          <UserX className="size-3.5" aria-hidden />
          Suspended
        </span>
      ) : null}
    </div>
  );
}
