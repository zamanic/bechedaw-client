"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/lib/api";
import { getClientJwtToken } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

/**
 * Downloads the branded PDF receipt for a paid order.
 *
 * The endpoint needs the same `Authorization: Bearer` header as every other
 * protected call, so a plain `<a href>` can't reach it — the file is fetched
 * with the token, turned into a blob URL, and handed to the browser. The
 * server's own `Content-Disposition` filename is reused when present.
 */
export function ReceiptDownload({
  orderId,
  label = "Download receipt",
  className,
}: {
  orderId: string;
  label?: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const token = await getClientJwtToken();
      if (!token) throw new Error("Your session has expired. Please sign in again.");

      const res = await fetch(`${API_URL}/api/payments/${encodeURIComponent(orderId)}/receipt`, {
        headers: { authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        // Flat envelope: { code, message }.
        let message = "We could not prepare the receipt just now.";
        try {
          const data = (await res.json()) as { message?: string } | null;
          if (data?.message) message = data.message;
        } catch {
          /* a non-JSON error body — fall back to the default copy */
        }
        throw new Error(message);
      }

      const filename = filenameFrom(res.headers.get("Content-Disposition")) ?? `bechedaw-receipt.pdf`;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Receipt downloaded.");
    } catch (thrown) {
      toast.error(thrown instanceof Error ? thrown.message : "We could not download the receipt.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={download}
      disabled={busy}
      className={cn("h-11 gap-2", className)}
    >
      {busy ? <Spinner /> : <Download className="size-4" aria-hidden />}
      {busy ? "Preparing…" : label}
    </Button>
  );
}

/** `attachment; filename="x.pdf"` → `x.pdf`. */
function filenameFrom(header: string | null): string | null {
  if (!header) return null;
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}
