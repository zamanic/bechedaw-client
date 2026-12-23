"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Tags } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { ListingImage } from "@/components/listings/listing-image";
import { Spinner } from "@/components/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiDelete, apiPatch, apiPost } from "@/lib/api";
import { categoryTint, formatDate, type Category } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAME_MAX = 40;
const DESCRIPTION_MAX = 300;

interface Draft {
  id: string | null;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}

const EMPTY_DRAFT: Draft = { id: null, name: "", description: "", image: "", isActive: true };

/**
 * Category CRUD in one screen. Everything is validated at the API boundary
 * too, but the client mirrors the same limits so a mistake is caught before a
 * round-trip.
 *
 * Deleting a category that still has listings is refused by the server
 * (BINV-009) — that message is toasted word for word, because it tells the
 * administrator exactly how many listings are in the way.
 */
export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [busy, setBusy] = useState(false);

  const editing = draft.id !== null;

  function openCreate() {
    setDraft(EMPTY_DRAFT);
    setOpen(true);
  }

  function openEdit(category: Category) {
    setDraft({
      id: category.id,
      name: category.name,
      description: category.description,
      image: category.image,
      isActive: category.isActive,
    });
    setOpen(true);
  }

  async function save() {
    const name = draft.name.trim();
    if (name.length < 2 || name.length > NAME_MAX) {
      toast.error(`Category name must be between 2 and ${NAME_MAX} characters.`);
      return;
    }

    const payload = {
      name,
      description: draft.description.trim().slice(0, DESCRIPTION_MAX),
      image: draft.image.trim(),
      isActive: draft.isActive,
    };

    setBusy(true);
    try {
      if (draft.id) {
        await apiPatch(`/api/categories/${draft.id}`, payload, true);
        toast.success("Category updated.");
      } else {
        await apiPost("/api/categories", payload, true);
        toast.success("Category created.");
      }
      setOpen(false);
      setDraft(EMPTY_DRAFT);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not save that category.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(category: Category): Promise<boolean> {
    try {
      await apiDelete(`/api/categories/${category.id}`, true);
      toast.success(`${category.name} was deleted.`);
      router.refresh();
      return true;
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "We could not delete that category.");
      return false;
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button size="lg" onClick={openCreate} className="h-11 gap-2">
          <Plus className="size-4" aria-hidden />
          New category
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
            <Tags className="size-5" aria-hidden />
          </span>
          <h3 className="bc-h3 mt-4 font-semibold text-ink">No categories yet</h3>
          <p className="bc-body mt-2 max-w-md text-muted-foreground">
            Sellers cannot publish anything until at least one category exists. Create the first one —
            it appears in the listing form and on the Browse page straight away.
          </p>
          <Button onClick={openCreate} className="mt-6 gap-2">
            <Plus aria-hidden />
            Create a category
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-col rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "size-12 shrink-0 overflow-hidden rounded-xl",
                    categoryTint(category.name)
                  )}
                >
                  <ListingImage src={category.image} alt={category.name} iconClassName="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium text-ink">{category.name}</p>
                    <Badge
                      className={cn(
                        "rounded-full border-0 ring-1 ring-inset",
                        category.isActive
                          ? "bg-status-delivered/12 text-status-delivered ring-status-delivered/25"
                          : "bg-status-cancelled/12 text-status-cancelled ring-status-cancelled/25"
                      )}
                    >
                      {category.isActive ? "Visible" : "Hidden"}
                    </Badge>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">/{category.slug}</p>
                </div>
              </div>

              <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
                {category.description || "No description yet."}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {category.listingCount.toLocaleString("en-US")} live listing
                {category.listingCount === 1 ? "" : "s"} · added {formatDate(category.createdAt)}
              </p>

              <div className="mt-4 flex items-center gap-2 border-t border-border/70 pt-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(category)}
                  className="gap-1.5"
                >
                  <Pencil aria-hidden />
                  Edit
                </Button>
                <ConfirmDialog
                  triggerLabel="Delete"
                  triggerVariant="destructive"
                  title={`Delete ${category.name}?`}
                  description={
                    category.listingCount > 0
                      ? `This category still holds ${category.listingCount} live listing(s). Bechedaw refuses the delete until they are moved or removed.`
                      : "The category disappears from the listing form and the Browse page. This cannot be undone."
                  }
                  confirmLabel="Delete category"
                  destructive
                  onConfirm={() => remove(category)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={(next) => (busy ? null : setOpen(next))}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit category" : "New category"}</DialogTitle>
            <DialogDescription>
              The slug is generated from the name, so renaming a category also renames its URL.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                value={draft.name}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, name: event.target.value.slice(0, NAME_MAX) }))
                }
                placeholder="e.g. Home Appliances"
                maxLength={NAME_MAX}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category-description">Description</Label>
              <Textarea
                id="category-description"
                value={draft.description}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    description: event.target.value.slice(0, DESCRIPTION_MAX),
                  }))
                }
                placeholder="What belongs in this category?"
                rows={3}
                maxLength={DESCRIPTION_MAX}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category-image">Cover image URL</Label>
              <Input
                id="category-image"
                value={draft.image}
                onChange={(event) => setDraft((prev) => ({ ...prev, image: event.target.value }))}
                placeholder="https://…"
                inputMode="url"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-secondary/50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink">Visible to sellers</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  A hidden category keeps its listings but leaves the listing form.
                </p>
              </div>
              <Switch
                checked={draft.isActive}
                onCheckedChange={(checked) => setDraft((prev) => ({ ...prev, isActive: checked }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button onClick={save} disabled={busy} className="gap-2">
              {busy ? <Spinner /> : null}
              {editing ? "Save changes" : "Create category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
