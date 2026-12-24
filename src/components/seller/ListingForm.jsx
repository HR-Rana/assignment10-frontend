"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  CircleAlert,
  ImagePlus,
  Info,
  Save,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import { Spinner, PageLoading } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { Panel } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { fieldErrors } from "@/lib/api";
import { CONDITIONS } from "@/lib/constants";
import { fileToDataUrl } from "@/lib/format";

const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_IMAGES = 5;

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(120, "Title must be at most 120 characters"),
  categoryId: z.string().regex(/^[a-f\d]{24}$/i, "Choose a category"),
  condition: z.enum(["new", "like-new", "used", "refurbished"], { error: "Choose the item's condition" }),
  price: z.coerce
    .number({ error: "Enter a valid price" })
    .finite("Enter a valid price")
    .min(1, "Price must be at least ৳1")
    .max(100000000, "Price cannot exceed ৳10,00,00,000"),
  location: z.string().trim().min(2, "Location is required").max(80, "Location must be at most 80 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(3000, "Description must be at most 3000 characters"),
});

const FORM_FIELDS = ["title", "description", "price", "categoryId", "condition", "location"];

const EMPTY_VALUES = {
  title: "",
  categoryId: "",
  condition: "used",
  price: "",
  location: "",
  description: "",
};

const CHECKLIST = [
  "Use a clear, descriptive title with the brand and model.",
  "Take photos in good light from a few different angles — the first photo is the cover.",
  "Describe any scratches, faults or missing accessories honestly.",
  "Price it fairly by comparing similar items on Bechedaw.",
  "Pick the right category and condition so buyers can find it.",
];

export default function ListingForm({ mode = "create", listingId = null }) {
  const router = useRouter();
  const { authedApi } = useAuth();
  const isEdit = mode === "edit";
  const fileInputRef = useRef(null);
  const hydratedRef = useRef(false);

  const [images, setImages] = useState([]);
  const [imagesError, setImagesError] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    data: metaData,
    loading: metaLoading,
    error: metaError,
    reload: reloadMeta,
  } = useFetch(() => authedApi("/listings/meta"), []);
  const categories = metaData?.categories || [];
  const locations = metaData?.locations || [];

  const {
    data: listingData,
    loading: listingLoading,
    error: listingError,
    reload: reloadListing,
  } = useFetch(() => authedApi(`/seller/listings/${listingId}`), [listingId], { enabled: isEdit && Boolean(listingId) });
  const listing = listingData?.listing || null;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_VALUES,
  });

  // Pre-fill the form once when editing an existing listing.
  useEffect(() => {
    if (!isEdit || !listing || hydratedRef.current) return;
    hydratedRef.current = true;
    reset({
      title: listing.title || "",
      categoryId: listing.category?.id || "",
      condition: listing.condition || "used",
      price: listing.price ?? "",
      location: listing.location || "",
      description: listing.description || "",
    });
    setImages(
      (listing.images || []).slice(0, MAX_IMAGES).map((src, index) => ({
        key: `existing-${index}`,
        kind: "existing",
        src,
      })),
    );
  }, [isEdit, listing, reset]);

  const titleValue = watch("title") || "";
  const descriptionValue = watch("description") || "";

  const handleFiles = async (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";
    if (selected.length === 0) return;
    setImagesError("");

    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      toast.error("A listing can have at most 5 images. Remove one before adding another.");
      return;
    }
    if (selected.length > room) {
      toast.error(`Only ${room} more image${room === 1 ? "" : "s"} can be added (maximum 5).`);
    }

    const accepted = [];
    for (const file of selected.slice(0, room)) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: use PNG, JPG, WEBP or GIF images.`);
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name} is larger than 2 MB. Please choose a smaller photo.`);
        continue;
      }
      try {
        const src = await fileToDataUrl(file);
        accepted.push({
          key: `file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          kind: "file",
          src,
          file,
        });
      } catch {
        toast.error(`Could not read ${file.name}. Please try another file.`);
      }
    }
    if (accepted.length > 0) {
      setImages((previous) => [...previous, ...accepted].slice(0, MAX_IMAGES));
    }
  };

  const removeImage = (key) => {
    setImages((previous) => previous.filter((image) => image.key !== key));
    setImagesError("");
  };

  const onSubmit = async (values) => {
    setServerError("");
    setImagesError("");

    if (images.length === 0) {
      setImagesError("Add at least one photo of the item.");
      toast.error("Add at least one photo before submitting.");
      return;
    }

    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("description", values.description);
    formData.append("price", String(values.price));
    formData.append("categoryId", values.categoryId);
    formData.append("condition", values.condition);
    formData.append("location", values.location);

    // Existing (already stored) image URLs travel as JSON; new uploads travel as files.
    // The server places kept images first, then new files — the same order shown in the preview.
    const keptUrls = images.filter((image) => image.kind === "existing").map((image) => image.src);
    if (keptUrls.length > 0) formData.append("images", JSON.stringify(keptUrls));
    images
      .filter((image) => image.kind === "file")
      .forEach((image) => formData.append("images", image.file));

    try {
      const response = await authedApi(isEdit ? `/seller/listings/${listingId}` : "/seller/listings", {
        method: isEdit ? "PATCH" : "POST",
        body: formData,
      });
      toast.success(response?.message || (isEdit ? "Listing updated and sent for review." : "Listing submitted for review!"));
      router.push("/dashboard/seller/listings");
    } catch (error) {
      const mapped = fieldErrors(error);
      let hasFieldError = false;
      FORM_FIELDS.forEach((field) => {
        if (mapped[field]) {
          setError(field, { type: "server", message: mapped[field] });
          hasFieldError = true;
        }
      });
      const imageMessage = mapped.images || mapped.image || mapped["images.0"];
      if (imageMessage) {
        setImagesError(imageMessage);
        hasFieldError = true;
      }
      if (!hasFieldError) {
        setServerError(error?.message || "Could not save your listing. Please try again.");
      }
      toast.error(error?.message || "Could not save your listing.");
    }
  };

  if (isEdit && listingLoading && !listing) {
    return <PageLoading label="Loading your listing…" />;
  }

  if (isEdit && listingError && !listing) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to my listings
        </Link>
        <ErrorState error={listingError} onRetry={reloadListing} title="We couldn't load this listing" />
      </div>
    );
  }

  if (isEdit && listing && listing.status === "sold") {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to my listings
        </Link>
        <div className="soft-card flex flex-col items-start gap-3 p-6">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
            <CircleAlert className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-extrabold text-base-content">This listing has been sold</h2>
          <p className="max-w-xl text-sm leading-relaxed text-base-content/60">
            Sold listings can&apos;t be edited because buyers rely on the description and photos they ordered from. You can
            delete it from your listings page or publish a new listing for similar items.
          </p>
          <Link href="/dashboard/seller/listings" className="btn-brand !px-4 !py-2.5 text-sm">
            <ArrowLeft className="h-4 w-4" /> Back to my listings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      {/* Main column */}
      <div className="space-y-5">
        <Panel
          title="Item details"
          description="Buyers use these details to decide whether to buy — be clear and specific."
          icon={Tag}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="listing-title" className="field-label">
                Listing title
              </label>
              <input
                id="listing-title"
                type="text"
                placeholder="e.g. Samsung Galaxy A54 5G — 8/256 GB, boxed"
                className="field-input"
                aria-invalid={errors.title ? "true" : undefined}
                {...register("title")}
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                {errors.title ? <p className="field-error !mt-0">{errors.title.message}</p> : <span />}
                <span className={`text-[11px] ${titleValue.length > 120 ? "font-bold text-rose-600" : "text-base-content/40"}`}>
                  {titleValue.length}/120
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="listing-category" className="field-label">
                Category
              </label>
              <select
                id="listing-category"
                className="field-select"
                aria-invalid={errors.categoryId ? "true" : undefined}
                {...register("categoryId")}
              >
                <option value="">{metaLoading ? "Loading categories…" : "Select a category"}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && <p className="field-error">{errors.categoryId.message}</p>}
            </div>

            <div>
              <label htmlFor="listing-condition" className="field-label">
                Condition
              </label>
              <select
                id="listing-condition"
                className="field-select"
                aria-invalid={errors.condition ? "true" : undefined}
                {...register("condition")}
              >
                {CONDITIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              {errors.condition && <p className="field-error">{errors.condition.message}</p>}
            </div>

            <div>
              <label htmlFor="listing-price" className="field-label">
                Price (BDT)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-base-content/45">
                  ৳
                </span>
                <input
                  id="listing-price"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  placeholder="e.g. 24500"
                  className="field-input !pl-8"
                  aria-invalid={errors.price ? "true" : undefined}
                  {...register("price")}
                />
              </div>
              {errors.price && <p className="field-error">{errors.price.message}</p>}
              <p className="mt-1 text-[11px] text-base-content/45">Buyers pay exactly this amount — the server locks it at checkout.</p>
            </div>

            <div>
              <label htmlFor="listing-location" className="field-label">
                Location
              </label>
              <input
                id="listing-location"
                type="text"
                list="listing-location-options"
                placeholder="e.g. Dhanmondi, Dhaka"
                className="field-input"
                aria-invalid={errors.location ? "true" : undefined}
                {...register("location")}
              />
              <datalist id="listing-location-options">
                {locations.map((location) => (
                  <option key={location} value={location} />
                ))}
              </datalist>
              {errors.location && <p className="field-error">{errors.location.message}</p>}
              <p className="mt-1 text-[11px] text-base-content/45">Where the item is available for pickup or delivery from.</p>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="listing-description" className="field-label">
                Description
              </label>
              <textarea
                id="listing-description"
                rows={7}
                placeholder="Describe the item, how long you've used it, what's included in the box, any faults, and how buyers can collect or receive it…"
                className="field-textarea"
                aria-invalid={errors.description ? "true" : undefined}
                {...register("description")}
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                {errors.description ? <p className="field-error !mt-0">{errors.description.message}</p> : <span />}
                <span className={`text-[11px] ${descriptionValue.length > 3000 ? "font-bold text-rose-600" : "text-base-content/40"}`}>
                  {descriptionValue.length}/3000
                </span>
              </div>
            </div>
          </div>

          {metaError && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
              <span>Categories couldn&apos;t be refreshed.</span>
              <button type="button" onClick={reloadMeta} className="underline">
                Retry
              </button>
            </div>
          )}
        </Panel>

        <Panel
          title="Photos"
          description="Add 1 to 5 photos. The first photo is used as the cover image on listings and search results."
          icon={ImagePlus}
          tone="bg-coral-50 text-coral-600"
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((image, index) => (
              <div
                key={image.key}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-base-300 bg-sand-100"
              >
                <SmartImage src={image.src} alt={`Item photo ${index + 1}`} className="h-full w-full object-cover" />
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-brand-700/95 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
                    Cover
                  </span>
                )}
                <span className="absolute bottom-2 left-2 rounded-full bg-neutral/70 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                  {image.kind === "file" ? "New upload" : "Saved"}
                </span>
                <button
                  type="button"
                  onClick={() => removeImage(image.key)}
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-rose-600 shadow transition hover:bg-rose-600 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}

            {images.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-base-300 bg-base-200/25 px-3 text-center transition hover:border-brand-600/50 hover:bg-brand-50/60"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <ImagePlus className="h-5 w-5" />
                </span>
                <span className="text-xs font-extrabold text-base-content">Add photos</span>
                <span className="text-[10px] text-base-content/50">
                  {MAX_IMAGES - images.length} slot{MAX_IMAGES - images.length === 1 ? "" : "s"} left · up to 2 MB each
                </span>
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={handleFiles}
          />

          {imagesError && (
            <p className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800" role="alert">
              <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {imagesError}
            </p>
          )}

          <p className="mt-3 text-[11px] leading-relaxed text-base-content/45">
            PNG, JPG, WEBP or GIF · up to 2 MB per photo · maximum 5 photos. Photos are stored securely with your listing.
          </p>
        </Panel>
      </div>

      {/* Sidebar */}
      <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <Panel title="Before you publish" icon={Sparkles} tone="bg-amber-50 text-amber-700">
          <ul className="space-y-2.5">
            {CHECKLIST.map((tip) => (
              <li key={tip} className="flex items-start gap-2 text-xs leading-relaxed text-base-content/65">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral-500" aria-hidden="true" /> {tip}
              </li>
            ))}
          </ul>
        </Panel>

        <div className="rounded-3xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
          <p className="flex items-center gap-1.5 font-extrabold">
            <Info className="h-4 w-4 shrink-0" /> Admin review required
          </p>
          <p className="mt-1.5">
            {isEdit
              ? "Saving any edit sends this listing back to admin review and clears its featured badge until it's approved again. Editing isn't possible once the item is sold or has confirmed orders."
              : "Your listing is submitted with the status “Pending review”. An admin checks it shortly — you'll get a notification when it's approved or if changes are needed."}
          </p>
        </div>

        {serverError && (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
            {serverError}
          </p>
        )}

        <div className="flex flex-col gap-2">
          <button type="submit" disabled={isSubmitting} className="btn-coral w-full !py-3">
            {isSubmitting ? <Spinner /> : isEdit ? <Save className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            {isSubmitting
              ? isEdit
                ? "Saving changes…"
                : "Submitting listing…"
              : isEdit
                ? "Save & resubmit for review"
                : "Submit listing for review"}
          </button>
          <Link
            href="/dashboard/seller/listings"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-sm font-bold text-base-content/70 transition hover:bg-base-200"
          >
            <ArrowLeft className="h-4 w-4" /> Cancel
          </Link>
          {isEdit && (
            <p className="text-center text-[11px] leading-relaxed text-base-content/45">
              Need to remove this listing instead?{" "}
              <Link
                href="/dashboard/seller/listings"
                className="font-bold text-rose-700 underline underline-offset-2"
              >
                Delete it from My Listings
              </Link>
              .
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
