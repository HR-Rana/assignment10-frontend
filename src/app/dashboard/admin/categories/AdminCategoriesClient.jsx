"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CircleAlert,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Link2,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Shapes,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Skeleton, Spinner } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { fieldErrors } from "@/lib/api";
import { fileToDataUrl, formatDate, formatNumber, titleCase } from "@/lib/format";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024;

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(60, "Category name must be at most 60 characters"),
  description: z.string().trim().max(500, "Description must be at most 500 characters"),
  image: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        /^https?:\/\/\S+$/i.test(value) ||
        value.startsWith("/images/") ||
        /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value),
      "Enter a valid http(s) image URL, upload a file, or leave it empty",
    ),
  isActive: z.boolean(),
});

function CategoryForm({ category, authedApi, onSaved, onCancel }) {
  const isEdit = Boolean(category);
  const fileRef = useRef(null);
  const [fileError, setFileError] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name || "",
      description: category?.description || "",
      image: category?.image || "",
      isActive: category ? Boolean(category.isActive) : true,
    },
  });

  const image = watch("image") || "";
  const description = watch("description") || "";
  const name = watch("name") || "";
  const isActive = watch("isActive");

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setFileError("");
    if (!IMAGE_TYPES.includes(file.type)) {
      setFileError("Use a PNG, JPG, WEBP or GIF image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setFileError("Image must be 1.5 MB or smaller. Try a smaller or compressed image.");
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      setValue("image", dataUrl, { shouldDirty: true, shouldValidate: true });
    } catch {
      setFileError("Could not read that image. Please try another file.");
    }
  };

  const onSubmit = async (values) => {
    setServerError("");
    const payload = {
      name: values.name,
      description: values.description,
      image: values.image,
      isActive: values.isActive,
    };
    try {
      const res = isEdit
        ? await authedApi(`/admin/categories/${category.id}`, { method: "PATCH", body: payload })
        : await authedApi("/admin/categories", { method: "POST", body: payload });
      toast.success(res?.message || (isEdit ? "Category updated." : "Category created."));
      onSaved(res?.category);
    } catch (error) {
      const mapped = fieldErrors(error);
      let fieldHit = false;
      ["name", "description", "image", "isActive"].forEach((field) => {
        if (mapped[field]) {
          setError(field, { type: "server", message: mapped[field] });
          fieldHit = true;
        }
      });
      if (!fieldHit) setServerError(error?.message || "Could not save this category. Please try again.");
      if (error?.status === 409) toast.error(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <label htmlFor="category-name" className="field-label">
          Category name
        </label>
        <input
          id="category-name"
          type="text"
          placeholder="e.g. Mobile Phones"
          className="field-input"
          aria-invalid={errors.name ? "true" : undefined}
          {...register("name")}
        />
        <div className="mt-1 flex items-center justify-between gap-2">
          {errors.name ? <p className="field-error !mt-0">{errors.name.message}</p> : <span />}
          <span className={`shrink-0 text-[11px] ${name.length > 60 ? "font-bold text-rose-600" : "text-base-content/40"}`}>
            {name.length}/60
          </span>
        </div>
      </div>

      <div>
        <label htmlFor="category-description" className="field-label">
          Description <span className="font-normal text-base-content/45">(optional)</span>
        </label>
        <textarea
          id="category-description"
          rows={3}
          maxLength={500}
          placeholder="What belongs in this category? Shown on the categories directory."
          className="field-textarea"
          aria-invalid={errors.description ? "true" : undefined}
          {...register("description")}
        />
        <div className="mt-1 flex items-center justify-between gap-2">
          {errors.description ? <p className="field-error !mt-0">{errors.description.message}</p> : <span />}
          <span className="shrink-0 text-[11px] text-base-content/40">{description.length}/500</span>
        </div>
      </div>

      <div>
        <label htmlFor="category-image" className="field-label">
          Cover image <span className="font-normal text-base-content/45">(optional)</span>
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40" />
            <input
              id="category-image"
              type="text"
              placeholder="https://… or /images/…"
              className="field-input !pl-10"
              aria-invalid={errors.image ? "true" : undefined}
              {...register("image")}
            />
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-100 px-4 text-xs font-bold text-base-content/75 transition hover:border-brand-600/40 hover:text-brand-800"
          >
            <ImagePlus className="h-4 w-4" /> Upload image
          </button>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleFile} />
        </div>
        {errors.image && <p className="field-error">{errors.image.message}</p>}
        {fileError && <p className="field-error">{fileError}</p>}

        <div className="mt-3">
          {image ? (
            <div className="relative h-36 w-full max-w-sm overflow-hidden rounded-2xl border border-base-300 bg-sand-100">
              <SmartImage src={image} alt="Category image preview" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setValue("image", "", { shouldDirty: true, shouldValidate: true })}
                aria-label="Remove category image"
                className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-rose-600 shadow transition hover:bg-rose-600 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="absolute bottom-2 left-2 rounded-full bg-neutral/70 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                Preview
              </span>
            </div>
          ) : (
            <p className="text-[11px] leading-relaxed text-base-content/45">
              Paste an image URL, use a local path like <code className="rounded bg-base-200 px-1">/images/seed/…</code>, or
              upload a PNG/JPG/WEBP/GIF up to 1.5 MB. Categories without an image get a soft patterned cover.
            </p>
          )}
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-base-200 bg-base-200/25 px-4 py-3">
        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-base-300 accent-brand-700" {...register("isActive")} />
        <span>
          <span className="block text-sm font-extrabold text-base-content">
            {isActive ? "Active — visible on the marketplace" : "Inactive — hidden from buyers"}
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-base-content/55">
            Inactive categories can&apos;t be picked for new listings and disappear from the public categories page. Existing
            listings keep their category.
          </span>
        </span>
      </label>

      {serverError && (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
          {serverError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-base-200 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-sm font-bold text-base-content/75 transition hover:bg-base-200 disabled:opacity-60"
        >
          Cancel
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-coral !px-5 !py-2.5">
          {isSubmitting ? <Spinner /> : isEdit ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Create category"}
        </button>
      </div>
    </form>
  );
}

function CategorySkeleton() {
  return (
    <div className="soft-card overflow-hidden" aria-hidden="true">
      <Skeleton className="h-36 w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-8 flex-1 rounded-xl" />
          <Skeleton className="h-8 flex-1 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function AdminCategoriesClient() {
  const { authedApi } = useAuth();
  const { data, loading, error, reload } = useFetch(() => authedApi("/admin/categories"), []);

  const [formState, setFormState] = useState(null); // { category: category | null }
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const categories = data?.categories || [];
  const activeCount = categories.filter((item) => item.isActive).length;
  const listingTotal = categories.reduce((sum, item) => sum + Number(item.totalListingCount || 0), 0);

  const toggleActive = async (category) => {
    setBusyId(category.id);
    try {
      const res = await authedApi(`/admin/categories/${category.id}`, {
        method: "PATCH",
        body: { isActive: !category.isActive },
      });
      toast.success(res?.message || (category.isActive ? "Category deactivated." : "Category activated."));
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not update this category.");
    } finally {
      setBusyId(null);
    }
  };

  const openDelete = (category) => {
    setDeleteTarget(category);
    setDeleteError("");
  };

  const submitDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const res = await authedApi(`/admin/categories/${deleteTarget.id}`, { method: "DELETE" });
      toast.success(res?.message || "Category deleted.");
      setDeleteTarget(null);
      reload();
    } catch (err) {
      const message = err?.message || "Could not delete this category.";
      setDeleteError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const quickDeactivateFromDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const res = await authedApi(`/admin/categories/${deleteTarget.id}`, {
        method: "PATCH",
        body: { isActive: false },
      });
      toast.success(res?.message || "Category deactivated.");
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not deactivate this category.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaved = () => {
    setFormState(null);
    reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin tools"
        title="Categories"
        description="Categories organise the marketplace and power browse filters. Categories that still have listings attached can't be deleted — deactivate them instead so they disappear from the public site."
        actions={
          <>
            <button type="button" onClick={reload} disabled={loading} className="btn-outline-brand !px-4 !py-2.5 text-sm">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
            <button type="button" onClick={() => setFormState({ category: null })} className="btn-coral !px-5 !py-2.5">
              <Plus className="h-4 w-4" /> Add category
            </button>
          </>
        }
      />

      {/* Summary */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="soft-card flex items-center gap-3.5 p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Shapes className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-extrabold text-base-content">{categories.length}</p>
            <p className="text-[11px] font-semibold text-base-content/50">Total categories</p>
          </div>
        </div>
        <div className="soft-card flex items-center gap-3.5 p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Eye className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-extrabold text-base-content">{activeCount}</p>
            <p className="text-[11px] font-semibold text-base-content/50">Active on the marketplace</p>
          </div>
        </div>
        <div className="soft-card flex items-center gap-3.5 p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coral-50 text-coral-600">
            <Layers className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xl font-extrabold text-base-content">{formatNumber(listingTotal)}</p>
            <p className="text-[11px] font-semibold text-base-content/50">Listings attached across categories</p>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading && !data ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <CategorySkeleton key={index} />
          ))}
        </div>
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load categories" />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Shapes}
          title="No categories yet"
          description="Create your first category so sellers can list items and buyers can browse by category."
          action={
            <button type="button" onClick={() => setFormState({ category: null })} className="btn-coral !px-5 !py-2.5">
              <Plus className="h-4 w-4" /> Add category
            </button>
          }
        />
      ) : (
        <>
          {error && (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
              {error.message}{" "}
              <button type="button" onClick={reload} className="underline">
                Retry
              </button>
            </p>
          )}

          <div className={`grid gap-5 sm:grid-cols-2 xl:grid-cols-3 ${loading ? "pointer-events-none opacity-60" : ""}`}>
            {categories.map((category) => {
              const busy = busyId === category.id;
              const hasListings = Number(category.totalListingCount || 0) > 0;
              return (
                <article
                  key={category.id}
                  className={`flex flex-col overflow-hidden rounded-3xl border bg-base-100 shadow-[0_8px_30px_rgba(22,48,43,0.04)] transition ${
                    category.isActive ? "border-base-300/70 hover:border-brand-600/30" : "border-base-300/70 opacity-90"
                  }`}
                >
                  <div className="relative h-36 w-full overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-neutral">
                    {category.image ? (
                      <SmartImage src={category.image} alt={category.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-dots">
                        <Tag className="h-10 w-10 text-white/50" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-neutral/70 to-transparent" aria-hidden="true" />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {category.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/40 bg-emerald-500/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur">
                          <Eye className="h-3 w-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-neutral/70 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white/90 backdrop-blur">
                          <EyeOff className="h-3 w-3" /> Inactive
                        </span>
                      )}
                    </div>
                    <p className="absolute bottom-2.5 left-3 right-3 truncate text-base font-extrabold text-white drop-shadow">
                      {category.name}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded-full bg-brand-50 px-2.5 py-1 font-bold text-brand-800">
                        {category.listingCount} live listing{category.listingCount === 1 ? "" : "s"}
                      </span>
                      <span className="rounded-full bg-sand-100 px-2.5 py-1 font-bold text-base-content/60" title="All non-deleted listings including pending/sold">
                        {category.totalListingCount ?? 0} attached total
                      </span>
                    </div>

                    <p className="mt-2.5 line-clamp-2 min-h-[2.4rem] text-xs leading-relaxed text-base-content/60">
                      {category.description || "No description added for this category."}
                    </p>

                    <p className="mt-2 text-[10px] text-base-content/40">
                      /{category.slug} · created {formatDate(category.createdAt)}
                    </p>

                    <div className="mt-auto grid grid-cols-3 gap-2 border-t border-base-200 pt-3.5">
                      <button
                        type="button"
                        onClick={() => setFormState({ category })}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-2 py-2 text-[11px] font-bold text-base-content/75 transition hover:border-brand-600/40 hover:text-brand-800"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(category)}
                        disabled={busy}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-bold transition disabled:opacity-60 ${
                          category.isActive
                            ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                            : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" /> {category.isActive ? "Disable" : "Enable"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openDelete(category)}
                        disabled={busy}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2 py-2 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Create / edit modal */}
      <Modal
        open={Boolean(formState)}
        onClose={() => setFormState(null)}
        size="lg"
        title={formState?.category ? `Edit “${formState.category.name}”` : "Add a new category"}
        description={
          formState?.category
            ? "Update the name, description, cover image or visibility. Renaming updates the public URL slug automatically."
            : "Give the category a clear name and an optional cover image. It appears on the public categories directory straight away when active."
        }
      >
        {formState && (
          <CategoryForm
            key={formState.category?.id || "new"}
            category={formState.category}
            authedApi={authedApi}
            onSaved={handleSaved}
            onCancel={() => setFormState(null)}
          />
        )}
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this category?"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently deleted. This only succeeds when no listings are attached to it — otherwise deactivate it instead.`
            : ""
        }
        confirmLabel={deleting ? "Deleting…" : "Yes, delete category"}
        cancelLabel="Keep category"
        tone="danger"
        loading={deleting}
        onConfirm={submitDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      >
        {deleteTarget && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-base-200 bg-base-200/30 px-3.5 py-3 text-xs">
              <Tag className="h-4 w-4 shrink-0 text-brand-700" />
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-base-content">{deleteTarget.name}</p>
                <p className="text-base-content/50">
                  {deleteTarget.listingCount} live · {deleteTarget.totalListingCount ?? 0} attached listing
                  {(deleteTarget.totalListingCount ?? 0) === 1 ? "" : "s"} in total
                </p>
              </div>
            </div>
            {deleteError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800" role="alert">
                <p className="flex items-start gap-2 font-semibold">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {deleteError}
                </p>
                {deleteTarget.isActive && (
                  <button
                    type="button"
                    onClick={quickDeactivateFromDelete}
                    disabled={Boolean(busyId)}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100 disabled:opacity-60"
                  >
                    <Power className="h-3.5 w-3.5" /> {busyId ? "Deactivating…" : "Deactivate instead"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
