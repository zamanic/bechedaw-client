"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ImageOff, Upload } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiPost } from "@/lib/api";
import { refreshClientSession } from "@/lib/auth-client";
import {
  IMAGE_ACCEPT,
  IMGBB_KEY,
  REJECTION_MESSAGE,
  UPLOAD_FAILED_MESSAGE,
  imageRejection,
  uploadToImgbb,
} from "@/lib/imgbb";
import type { SellerApplication } from "@/lib/types";
import { cn } from "@/lib/utils";

// Uploads resolve to an ImgBB https URL; seeded documents are served from /images/.
const URL_PATTERN = /^(https?:\/\/|\/images\/)/i;

interface Errors {
  businessName?: string;
  businessDescription?: string;
  nidOrDocument?: string;
}

/**
 * "Become a Seller" application form (Assignment 10 §Seller upgrade flow).
 *
 * The three submitted fields mirror `validateSellerApplication` on the Express
 * side exactly — same limits, same URL requirement — so a request is only sent
 * when the server would accept it, and the server's answer is still the one
 * that decides the outcome.
 */
export function SellerApplicationForm({
  name,
  email,
  defaultBusinessName,
  defaultBusinessDescription,
  defaultDocument,
}: {
  name: string;
  email: string;
  defaultBusinessName: string;
  defaultBusinessDescription: string;
  defaultDocument: string;
}) {
  const [businessName, setBusinessName] = useState(defaultBusinessName);
  const [businessDescription, setBusinessDescription] = useState(defaultBusinessDescription);
  const [document, setDocument] = useState(defaultDocument);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [created, setCreated] = useState<SellerApplication | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function validate(): Errors {
    const next: Errors = {};
    const trimmedName = businessName.trim();
    const trimmedDescription = businessDescription.trim();

    if (trimmedName.length < 3 || trimmedName.length > 80) {
      next.businessName = "Your business name needs to be between 3 and 80 characters.";
    }
    if (trimmedDescription.length < 20) {
      next.businessDescription =
        "Describe what you sell in at least 20 characters — this is what the reviewer reads.";
    }
    if (!URL_PATTERN.test(document.trim())) {
      next.nidOrDocument = "Upload a document or paste a direct image URL that starts with http.";
    }
    return next;
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset immediately so picking the same file twice still fires a change.
    event.target.value = "";
    if (!file) return;

    const rejection = imageRejection(file);
    if (rejection) {
      toast.error(REJECTION_MESSAGE[rejection]);
      return;
    }

    setUploading(true);
    try {
      const url = await uploadToImgbb(file);
      setDocument(url);
      setErrors((prev) => ({ ...prev, nidOrDocument: undefined }));
      toast.success("Document uploaded.");
    } catch {
      toast.error(UPLOAD_FAILED_MESSAGE);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("Please fix the highlighted fields before submitting.");
      return;
    }

    setPending(true);
    try {
      const result = await apiPost<{ application: SellerApplication }>(
        "/api/seller-applications",
        {
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: document.trim(),
        },
        true
      );
      // The application flips role → seller and sellerStatus → pending in the
      // database, so the cached session has to be re-read before the navbar
      // and the dashboards agree with it.
      await refreshClientSession();
      setCreated(result.application);
      toast.success("Application submitted — an administrator will review it shortly.");
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Something went wrong. Please try again."
      );
    } finally {
      setPending(false);
    }
  }

  if (created) {
    return <ApplicationReceived application={created} name={name} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <ReadOnlyField label="Your name" value={name} />
        <ReadOnlyField label="Account email" value={email} />
      </div>

      <Field label="Business name" htmlFor="seller-business-name" error={errors.businessName}>
        <Input
          id="seller-business-name"
          name="businessName"
          placeholder="Dhaka Gadget House"
          value={businessName}
          maxLength={80}
          onChange={(event) => setBusinessName(event.target.value)}
          aria-invalid={Boolean(errors.businessName)}
          className="h-10"
        />
      </Field>

      <Field
        label="What do you sell?"
        htmlFor="seller-business-description"
        error={errors.businessDescription}
        hint={`${businessDescription.trim().length}/20 characters minimum`}
      >
        <Textarea
          id="seller-business-description"
          name="businessDescription"
          rows={5}
          maxLength={600}
          placeholder="I refurbish and resell laptops, phones and accessories, all tested and graded before they are listed."
          value={businessDescription}
          onChange={(event) => setBusinessDescription(event.target.value)}
          aria-invalid={Boolean(errors.businessDescription)}
          className="min-h-28"
        />
      </Field>

      <Field
        label="NID or business document photo"
        htmlFor="seller-document-url"
        error={errors.nidOrDocument}
        hint={
          IMGBB_KEY
            ? "JPG or PNG, up to 8 MB. Upload a file or paste a URL."
            : "Image uploads are not configured here, so paste a direct image URL."
        }
      >
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="seller-document-url"
              name="nidOrDocument"
              type="url"
              inputMode="url"
              placeholder="https://i.ibb.co/…/nid-front.jpg"
              value={document}
              onChange={(event) => setDocument(event.target.value)}
              aria-invalid={Boolean(errors.nidOrDocument)}
              className="h-10"
            />
            <input
              ref={fileRef}
              type="file"
              accept={IMAGE_ACCEPT}
              onChange={handleFile}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              className="h-10 shrink-0"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <>
                  <Spinner />
                  Uploading
                </>
              ) : (
                <>
                  <Upload className="size-4" aria-hidden />
                  Upload file
                </>
              )}
            </Button>
          </div>

          {URL_PATTERN.test(document.trim()) ? (
            <div className="flex items-center gap-3 rounded-xl bg-secondary/60 p-3 ring-1 ring-foreground/5">
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-card ring-1 ring-foreground/10">
                {/* User-supplied URL — next/image cannot know this host. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={document.trim()}
                  alt="Uploaded verification document preview"
                  className="h-full w-full object-cover"
                />
              </span>
              <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                {document.trim()}
              </p>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <ImageOff className="size-3.5" aria-hidden />
              Only the reviewer sees this document. It is never shown on your storefront.
            </p>
          )}
        </div>
      </Field>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={pending || uploading} className="h-11">
          {pending ? (
            <>
              <Spinner />
              Submitting
            </>
          ) : (
            "Submit application"
          )}
        </Button>
        <p className="text-xs text-muted-foreground">
          Submitting does not publish anything. An administrator reviews it first.
        </p>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */

function ApplicationReceived({
  application,
  name,
}: {
  application: SellerApplication;
  name: string;
}) {
  return (
    <div className="rounded-2xl bg-card p-7 ring-1 ring-foreground/10">
      <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-tint text-emerald">
        <CheckCircle2 className="size-6" aria-hidden />
      </span>
      <h2 className="bc-h3 mt-5 font-semibold text-ink">Application received</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Thanks, {name || "there"}. An administrator has <strong className="text-ink">{application.businessName}</strong>{" "}
        in the review queue. You will get a notification the moment there is a decision, and your
        verification page always shows the current status.
      </p>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-secondary/50 px-4 py-3 ring-1 ring-foreground/5">
          <dt className="text-xs font-medium text-muted-foreground">Status</dt>
          <dd className="mt-1 font-heading text-lg font-bold text-ink">Pending review</dd>
        </div>
        <div className="rounded-xl bg-secondary/50 px-4 py-3 ring-1 ring-foreground/5">
          <dt className="text-xs font-medium text-muted-foreground">Reference</dt>
          <dd className="mt-1 truncate font-mono text-sm text-ink">{application.id}</dd>
        </div>
      </dl>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/dashboard/seller/status"
          className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2")}
        >
          Track your application
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link
          href="/listings"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11")}
        >
          Browse listings meanwhile
        </Link>
      </div>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex h-10 items-center rounded-lg border border-input bg-secondary/50 px-3 text-sm text-muted-foreground">
        {value || "—"}
      </div>
      <p className="text-xs text-muted-foreground">From your account — change it in profile settings.</p>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={htmlFor}>{label}</Label>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p className={cn("text-xs text-status-failed")} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
