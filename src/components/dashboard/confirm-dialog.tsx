"use client";

import { useState } from "react";

import { Spinner } from "@/components/spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/**
 * The one confirmation dialog the dashboards share. Every irreversible or
 * externally-visible action (approve, reject, ban, delete) goes through it, so
 * nothing destructive happens on a single stray click — the UX contract's
 * "no default alert()" rule, done properly.
 *
 * `onConfirm` resolves to `true` only when the work actually succeeded; the
 * dialog then closes itself. Returning `false` (which the callers do after
 * toasting an `ApiError`) keeps the note the reviewer typed on screen.
 */
export function ConfirmDialog({
  triggerLabel,
  triggerVariant = "outline",
  triggerClassName,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
  withNote = false,
  noteLabel = "Reason (shown to the seller)",
  notePlaceholder,
  noteMaxLength = 200,
  onConfirm,
}: {
  triggerLabel: string;
  triggerVariant?: "default" | "outline" | "secondary" | "ghost" | "destructive";
  triggerClassName?: string;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  /** Ask for a free-text reason and hand it to `onConfirm`. */
  withNote?: boolean;
  noteLabel?: string;
  notePlaceholder?: string;
  noteMaxLength?: number;
  onConfirm: (note: string) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function confirm() {
    setBusy(true);
    try {
      const ok = await onConfirm(note.trim());
      if (ok) {
        setOpen(false);
        setNote("");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        // Never let the dialog disappear mid-request.
        if (!busy) setOpen(next);
      }}
    >
      <AlertDialogTrigger
        className={cn(buttonVariants({ variant: triggerVariant, size: "sm" }), triggerClassName)}
        disabled={busy}
      >
        {triggerLabel}
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {withNote ? (
          <div className="space-y-1.5">
            <Label htmlFor="confirm-note" className="text-xs text-muted-foreground">
              {noteLabel}
            </Label>
            <Textarea
              id="confirm-note"
              value={note}
              onChange={(event) => setNote(event.target.value.slice(0, noteMaxLength))}
              placeholder={notePlaceholder}
              rows={3}
              maxLength={noteMaxLength}
            />
            <p className="text-right text-xs text-muted-foreground tabular-nums">
              {note.length}/{noteMaxLength}
            </p>
          </div>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={confirm}
            disabled={busy}
            className={cn(
              "gap-2",
              destructive && "bg-status-failed text-white hover:bg-status-failed/90"
            )}
          >
            {busy ? <Spinner /> : null}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
