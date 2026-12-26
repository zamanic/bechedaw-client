"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageOff, Upload, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiPatch } from "@/lib/api";
import { refreshClientSession } from "@/lib/auth-client";
import {
  IMAGE_ACCEPT,
  IMGBB_KEY,
  REJECTION_MESSAGE,
  UPLOAD_FAILED_MESSAGE,
  imageRejection,
  uploadToImgbb,
} from "@/lib/imgbb";
import { initials, type Me } from "@/lib/types";
import { cn } from "@/lib/utils";

// Uploads resolve to an ImgBB https URL; seeded avatars are served from /images/.
const URL_PATTERN = /^(https?:\/\/|\/images\/)/i;

interface Errors {
  name?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
}

/**
 * The single account form behind `/dashboard/profile`, shared by all three
 * roles. Field limits mirror `validateProfile` on the Express side, and the
 * server remains the one that decides what is stored.
 */
export function ProfileForm({
  name,
  email,
  image,
  phone,
  address,
  businessName,
  businessDescription,
  isSeller,
}: {
  name: string;
  email: string;
  image: string;
  phone: string;
  address: string;
  businessName: string;
  businessDescription: string;
  isSeller: boolean;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(name);
  const [photo, setPhoto] = useState(image);
  const [phoneNumber, setPhoneNumber] = useState(phone);
  const [addressLine, setAddressLine] = useState(address);
  const [shopName, setShopName] = useState(businessName);
  const [shopDescription, setShopDescription] = useState(businessDescription);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function validate(): Errors {
    const next: Errors = {};
    const trimmedName = displayName.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      next.name = "Your display name needs to be between 2 and 80 characters.";
    }
    if (phoneNumber.trim().length > 24) {
      next.phone = "Keep the phone number under 24 characters.";
    }
    if (addressLine.trim().length > 200) {
      next.address = "Keep the address under 200 characters.";
    }
    if (isSeller) {
      if (shopName.trim().length > 80) {
        next.businessName = "Keep the business name under 80 characters.";
      }
      if (shopDescription.trim().length > 600) {
        next.businessDescription = "Keep the description under 600 characters.";
      }
    }
    return next;
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset first so choosing the same file twice still fires a change event.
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
      setPhoto(url);
      toast.success("Photo uploaded — save to apply it.");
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
      toast.error("Please fix the highlighted fields before saving.");
      return;
    }

    setPending(true);
    try {
      await apiPatch<{ user: Me }>(
        "/api/users/me",
        {
          name: displayName.trim(),
          profileImage: photo.trim(),
          phone: phoneNumber.trim(),
          address: addressLine.trim(),
          ...(isSeller
            ? { businessName: shopName.trim(), businessDescription: shopDescription.trim() }
            : {}),
        },
        true
      );
      // The Express API wrote straight to Mongo, so the cached session has to
      // be re-read before the navbar avatar agrees with the saved photo.
      await refreshClientSession();
      router.refresh();
      toast.success("Profile saved.");
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Something went wrong. Please try again."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <div className="grid gap-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start">
        <div className="space-y-3">
          <Avatar className="size-28 rounded-2xl">
            {photo ? <AvatarImage src={photo} alt="" className="rounded-2xl" /> : null}
            <AvatarFallback className="rounded-2xl bg-emerald text-2xl font-semibold text-on-emerald">
              {initials(displayName || email)}
            </AvatarFallback>
          </Avatar>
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
            className="h-9 w-full"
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
                Change photo
              </>
            )}
          </Button>
        </div>

        <div className="space-y-5">
          <Field label="Display name" htmlFor="profile-name" error={errors.name}>
            <Input
              id="profile-name"
              name="name"
              value={displayName}
              maxLength={80}
              onChange={(event) => setDisplayName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
              className="h-10"
            />
          </Field>

          <div className="space-y-2">
            <Label htmlFor="profile-email">Account email</Label>
            <div className="flex h-10 items-center rounded-lg border border-input bg-secondary/50 px-3 text-sm text-muted-foreground">
              {email}
            </div>
            <p className="text-xs text-muted-foreground">
              Your email signs you in, so it cannot be changed here.
            </p>
          </div>

          <Field
            label="Photo URL"
            htmlFor="profile-photo"
            hint={
              IMGBB_KEY
                ? "Upload a file above, or paste an image URL."
                : "Paste a direct image URL — uploads are not configured here."
            }
          >
            <Input
              id="profile-photo"
              name="profileImage"
              type="url"
              inputMode="url"
              placeholder="https://i.ibb.co/…/avatar.jpg"
              value={photo}
              onChange={(event) => setPhoto(event.target.value)}
              className="h-10"
            />
            {photo && !URL_PATTERN.test(photo.trim()) ? (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <ImageOff className="size-3.5" aria-hidden />
                That does not look like a link, so the avatar stays as it is.
              </p>
            ) : null}
          </Field>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone" htmlFor="profile-phone" error={errors.phone}>
          <Input
            id="profile-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            placeholder="+880 17XX XXX XXX"
            value={phoneNumber}
            maxLength={24}
            onChange={(event) => setPhoneNumber(event.target.value)}
            aria-invalid={Boolean(errors.phone)}
            className="h-10"
          />
        </Field>

        <Field
          label="Delivery address"
          htmlFor="profile-address"
          error={errors.address}
          hint="Shown to the seller when you place an order."
        >
          <Textarea
            id="profile-address"
            name="address"
            rows={2}
            maxLength={200}
            placeholder="House 12, Road 5, Dhanmondi, Dhaka 1205"
            value={addressLine}
            onChange={(event) => setAddressLine(event.target.value)}
            aria-invalid={Boolean(errors.address)}
            className="min-h-10"
          />
        </Field>
      </div>

      {isSeller ? (
        <section className="space-y-5 rounded-2xl bg-secondary/50 p-5 ring-1 ring-foreground/10">
          <div>
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-ink">
              <UserRound className="size-4 text-emerald" aria-hidden />
              Public storefront
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              This is what buyers read on your seller page and on every listing you post.
            </p>
          </div>

          <Field label="Business name" htmlFor="profile-business-name" error={errors.businessName}>
            <Input
              id="profile-business-name"
              name="businessName"
              maxLength={80}
              placeholder="Dhaka Gadget House"
              value={shopName}
              onChange={(event) => setShopName(event.target.value)}
              aria-invalid={Boolean(errors.businessName)}
              className="h-10"
            />
          </Field>

          <Field
            label="What you sell"
            htmlFor="profile-business-description"
            error={errors.businessDescription}
          >
            <Textarea
              id="profile-business-description"
              name="businessDescription"
              rows={4}
              maxLength={600}
              placeholder="I refurbish and resell laptops, phones and accessories, all tested and graded before they are listed."
              value={shopDescription}
              onChange={(event) => setShopDescription(event.target.value)}
              aria-invalid={Boolean(errors.businessDescription)}
              className="min-h-24"
            />
          </Field>
        </section>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={pending || uploading} className="h-11">
          {pending ? (
            <>
              <Spinner />
              Saving
            </>
          ) : (
            "Save changes"
          )}
        </Button>
        <p className="text-xs text-muted-foreground">
          Changes take effect across the whole site as soon as they are saved.
        </p>
      </div>
    </form>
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
