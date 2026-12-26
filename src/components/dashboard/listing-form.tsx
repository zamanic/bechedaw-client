"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageOff, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiPatch, apiPost } from "@/lib/api";
import {
  IMAGE_ACCEPT,
  IMGBB_KEY,
  REJECTION_MESSAGE,
  UPLOAD_FAILED_MESSAGE,
  imageRejection,
  uploadToImgbb,
} from "@/lib/imgbb";
import { BD_LOCATIONS, CONDITION_LABEL, CONDITIONS, type Condition } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The one listing form — create and edit.
 *
 * Mirrors `validateListing` on the Express side exactly (same limits, same
 * enums, same URL rules), so a request is only sent when the server would
 * accept it; the server's answer is still the one that decides. `PATCH
 * /api/listings/:id` re-enters moderation, which is why editing sends the full
 * payload rather than a patch.
 */

const MAX_IMAGES = 8;
const MAX_TAGS = 10;
const PRICE_CEILING = 100_000_000;
const URL_PATTERN = /^(https?:\/\/|\/images\/)/i;

export interface ListingFormCategory {
  id: string;
  name: string;
}

export interface ListingFormInitial {
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: Condition;
  location: string;
  tags: string[];
  specs: Record<string, string>;
}

interface Errors {
  title?: string;
  description?: string;
  images?: string;
  price?: string;
  categoryId?: string;
  condition?: string;
  location?: string;
}

interface SpecRow {
  key: string;
  value: string;
}

export function ListingForm({
  mode,
  listingId,
  categories,
  initial,
}: {
  mode: "create" | "edit";
  listingId?: string;
  categories: ListingFormCategory[];
  initial?: ListingFormInitial;
}) {
  const router = useRouter();

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [condition, setCondition] = useState<Condition | "">(initial?.condition ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [specRows, setSpecRows] = useState<SpecRow[]>(
    initial ? Object.entries(initial.specs).map(([key, value]) => ({ key, value })) : []
  );

  const [urlInput, setUrlInput] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function validate(): Errors {
    const next: Errors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const amount = Number(price);

    if (trimmedTitle.length < 4 || trimmedTitle.length > 120) {
      next.title = "Give it a clear title — between 4 and 120 characters.";
    }
    if (trimmedDescription.length < 20) {
      next.description = "Describe the item in at least 20 characters: age, faults, what is included.";
    }
    if (images.length < 1 || images.length > MAX_IMAGES) {
      next.images = `Add between 1 and ${MAX_IMAGES} photos — the first one becomes the cover.`;
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > PRICE_CEILING) {
      next.price = "Enter a price in BDT, above 0.";
    }
    if (!categoryId) next.categoryId = "Choose the category buyers will browse under.";
    if (!CONDITIONS.includes(condition as Condition)) next.condition = "Pick the item's condition.";
    if (!location.trim()) next.location = "Add the city or area the item is in.";
    return next;
  }

  async function handleFiles(files: File[]) {
    if (files.length === 0) return;
    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      toast.error(`You can add up to ${MAX_IMAGES} photos.`);
      return;
    }
    const selected = files.slice(0, room);

    setUploading(true);
    const added: string[] = [];
    try {
      for (const file of selected) {
        const rejection = imageRejection(file);
        if (rejection) {
          toast.error(REJECTION_MESSAGE[rejection]);
          continue;
        }
        try {
          added.push(await uploadToImgbb(file));
        } catch {
          toast.error(UPLOAD_FAILED_MESSAGE);
        }
      }
      if (added.length > 0) {
        setImages((prev) => [...prev, ...added].slice(0, MAX_IMAGES));
        setErrors((prev) => ({ ...prev, images: undefined }));
        toast.success(added.length === 1 ? "Photo added." : `${added.length} photos added.`);
      }
    } finally {
      setUploading(false);
    }
  }

  function addUrl() {
    const raw = urlInput.trim();
    if (!raw) {
      toast.error("Paste an image link first, or upload a photo.");
      return;
    }
    // Accept links pasted without a scheme (e.g. "i.ibb.co/abc/photo.jpg").
    const url = /^(\/images\/|https?:\/\/)/i.test(raw)
      ? raw
      : /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(raw)
        ? `https://${raw}`
        : raw;
    if (!URL_PATTERN.test(url)) {
      toast.error("Image links have to start with http.");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      toast.error(`You can add up to ${MAX_IMAGES} photos.`);
      return;
    }
    setImages((prev) => [...prev, url]);
    setErrors((prev) => ({ ...prev, images: undefined }));
    setUrlInput("");
    toast.success("Photo link added.");
  }

  function moveImage(index: number) {
    setImages((prev) => {
      if (index <= 0) return prev;
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  }

  function addTag() {
    const tag = tagInput.trim().replace(/,$/, "");
    if (!tag) return;
    if (tags.length >= MAX_TAGS) {
      toast.error(`Up to ${MAX_TAGS} tags.`);
      return;
    }
    if (tags.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
      setTagInput("");
      return;
    }
    setTags((prev) => [...prev, tag]);
    setTagInput("");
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

    const specs: Record<string, string> = {};
    for (const row of specRows) {
      const key = row.key.trim();
      if (!key) continue;
      specs[key] = row.value.trim();
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      images,
      price: Math.round(Number(price)),
      categoryId,
      condition,
      location: location.trim(),
      tags,
      specs,
    };

    setPending(true);
    try {
      if (mode === "edit" && listingId) {
        await apiPatch(`/api/listings/${listingId}`, payload, true);
        toast.success("Listing updated. It re-enters the review queue before going live again.");
      } else {
        await apiPost("/api/listings", payload, true);
        toast.success("Listing submitted — an administrator reviews it before it goes live.");
      }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "We could not save the listing. Please try again."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Photos -------------------------------------------------------- */}
      <FormSection
        title="Photos"
        description={`The first photo is the cover. Up to ${MAX_IMAGES}, JPG or PNG.`}
      >
        {images.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((src, index) => (
              <li
                key={`${src}-${index}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10"
              >
                {/* User-supplied URL — next/image cannot know this host. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Listing photo ${index + 1}`} className="h-full w-full object-cover" />
                {index === 0 ? (
                  <span className="absolute top-2 left-2 rounded-full bg-emerald px-2 py-0.5 text-[0.65rem] font-semibold text-on-emerald">
                    Cover
                  </span>
                ) : null}
                <div className="absolute top-2 right-2 flex gap-1">
                  {index > 0 ? (
                    <button
                      type="button"
                      onClick={() => moveImage(index)}
                      aria-label={`Make photo ${index + 1} the cover`}
                      className="grid size-7 place-items-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
                    >
                      <Upload className="size-3.5" aria-hidden />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                    aria-label={`Remove photo ${index + 1}`}
                    className="grid size-7 place-items-center rounded-full bg-black/55 text-white transition-colors hover:bg-status-failed"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
            <ImageOff className="size-4" aria-hidden />
            No photos yet — a listing without a cover photo cannot be published.
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="listing-image-url"
            type="url"
            inputMode="url"
            placeholder="Paste a direct image URL"
            value={urlInput}
            onChange={(event) => setUrlInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addUrl();
              }
            }}
            className="h-10"
          />
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="h-10 shrink-0" onClick={addUrl}>
              <Plus aria-hidden />
              Add link
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept={IMAGE_ACCEPT}
              multiple
              onChange={(event) => {
                // Copy the FileList before clearing the input: `event.target.files`
                // is live, so resetting the value first would empty it.
                const files = Array.from(event.target.files ?? []);
                event.target.value = "";
                void handleFiles(files);
              }}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              className="h-10 shrink-0"
              disabled={uploading || images.length >= MAX_IMAGES}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <>
                  <Spinner />
                  Uploading
                </>
              ) : (
                <>
                  <Upload aria-hidden />
                  Upload
                </>
              )}
            </Button>
          </div>
        </div>
        {errors.images ? (
          <p role="alert" className="text-xs text-status-failed">
            {errors.images}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            {IMGBB_KEY
              ? `${images.length}/${MAX_IMAGES} added.`
              : `${images.length}/${MAX_IMAGES} added. Uploads are not configured here, so paste a direct image URL.`}
          </p>
        )}
      </FormSection>

      {/* The item ------------------------------------------------------ */}
      <FormSection title="The item" description="What a buyer reads first.">
        <Field label="Title" htmlFor="listing-title" error={errors.title} hint={`${title.trim().length}/120`}>
          <Input
            id="listing-title"
            value={title}
            maxLength={120}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="iPhone 13 128GB — Midnight, with box"
            aria-invalid={Boolean(errors.title)}
            className="h-10"
          />
        </Field>

        <Field
          label="Description"
          htmlFor="listing-description"
          error={errors.description}
          hint={`${description.trim().length}/20 minimum`}
        >
          <Textarea
            id="listing-description"
            rows={6}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Bought in 2023, used with a case the whole time. Battery health 89%. Box, cable and original receipt included. No scratches on the screen."
            aria-invalid={Boolean(errors.description)}
            className="min-h-32"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" htmlFor="listing-category" error={errors.categoryId}>
            <Select
              value={categoryId}
              onValueChange={(value) => {
                setCategoryId(value ?? "");
                setErrors((prev) => ({ ...prev, categoryId: undefined }));
              }}
            >
              <SelectTrigger id="listing-category" className="h-10 w-full">
                <SelectValue>
                  {(value) =>
                    categories.find((category) => category.id === value)?.name ?? "Choose a category"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Condition" htmlFor="listing-condition" error={errors.condition}>
            <Select
              value={condition}
              onValueChange={(value) => {
                setCondition((value ?? "") as Condition | "");
                setErrors((prev) => ({ ...prev, condition: undefined }));
              }}
            >
              <SelectTrigger id="listing-condition" className="h-10 w-full">
                <SelectValue>
                  {(value) => (value ? CONDITION_LABEL[value as Condition] : "Pick a condition")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {CONDITIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {CONDITION_LABEL[option]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field
            label="Price (BDT)"
            htmlFor="listing-price"
            error={errors.price}
            hint="The amount the buyer pays."
          >
            <Input
              id="listing-price"
              type="number"
              inputMode="numeric"
              min={0}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="28500"
              aria-invalid={Boolean(errors.price)}
              className="h-10"
            />
          </Field>

          <Field label="Location" htmlFor="listing-location" error={errors.location}>
            <Input
              id="listing-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Dhaka"
              list="listing-location-options"
              aria-invalid={Boolean(errors.location)}
              className="h-10"
            />
            <datalist id="listing-location-options">
              {BD_LOCATIONS.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </Field>
        </div>
      </FormSection>

      {/* Tags ---------------------------------------------------------- */}
      <FormSection
        title="Tags"
        description={`Optional keywords buyers can search — up to ${MAX_TAGS}.`}
      >
        {tags.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag}>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-tint px-3 py-1 text-xs font-medium text-emerald">
                  {tag}
                  <button
                    type="button"
                    onClick={() => setTags((prev) => prev.filter((item) => item !== tag))}
                    aria-label={`Remove tag ${tag}`}
                    className="rounded-full transition-colors hover:text-status-failed"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="flex gap-2">
          <Input
            id="listing-tag"
            value={tagInput}
            maxLength={30}
            onChange={(event) => setTagInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                addTag();
              }
            }}
            placeholder="e.g. apple, warranty, cash-on-delivery"
            className="h-10"
          />
          <Button
            type="button"
            variant="outline"
            className="h-10 shrink-0"
            onClick={addTag}
            disabled={tags.length >= MAX_TAGS}
          >
            <Plus aria-hidden />
            Add tag
          </Button>
        </div>
      </FormSection>

      {/* Specifications ------------------------------------------------ */}
      <FormSection
        title="Specifications"
        description="Optional facts in a label/value pair — brand, size, warranty."
      >
        {specRows.length > 0 ? (
          <ul className="space-y-3">
            {specRows.map((row, index) => (
              <li key={index} className="flex flex-col gap-2 sm:flex-row">
                <Input
                  aria-label={`Specification ${index + 1} label`}
                  value={row.key}
                  maxLength={40}
                  onChange={(event) =>
                    setSpecRows((prev) =>
                      prev.map((item, i) => (i === index ? { ...item, key: event.target.value } : item))
                    )
                  }
                  placeholder="Brand"
                  className="h-10 sm:w-56"
                />
                <Input
                  aria-label={`Specification ${index + 1} value`}
                  value={row.value}
                  maxLength={120}
                  onChange={(event) =>
                    setSpecRows((prev) =>
                      prev.map((item, i) => (i === index ? { ...item, value: event.target.value } : item))
                    )
                  }
                  placeholder="Apple"
                  className="h-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  className="h-10 shrink-0 text-muted-foreground hover:text-status-failed"
                  onClick={() => setSpecRows((prev) => prev.filter((_, i) => i !== index))}
                  aria-label={`Remove specification ${index + 1}`}
                >
                  <Trash2 aria-hidden />
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No specifications yet.</p>
        )}

        <Button
          type="button"
          variant="outline"
          className="h-10"
          onClick={() => setSpecRows((prev) => [...prev, { key: "", value: "" }])}
        >
          <Plus aria-hidden />
          Add specification
        </Button>
      </FormSection>

      {/* Submit -------------------------------------------------------- */}
      <div className="flex flex-wrap items-center gap-4 border-t border-border/70 pt-6">
        <Button type="submit" size="lg" disabled={pending || uploading} className="h-11 gap-2">
          {pending ? <Spinner /> : null}
          {mode === "edit" ? "Save changes" : "Submit listing"}
        </Button>
        <p className="text-xs text-muted-foreground">
          {mode === "edit"
            ? "Saving re-enters the review queue — an administrator approves it again before it goes live."
            : "Submitting does not publish anything. An administrator reviews every listing first."}
        </p>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
      <div>
        <h2 className="bc-h3 font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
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
