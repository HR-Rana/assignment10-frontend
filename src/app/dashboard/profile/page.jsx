"use client";

import { useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Heart,
  ImagePlus,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import StarRating from "@/components/ui/StarRating";
import { RoleBadge } from "@/components/ui/StatusBadge";
import { Spinner } from "@/components/ui/Skeleton";
import { Panel, InfoRow } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { fieldErrors } from "@/lib/api";
import { fileToDataUrl, formatDate, initials } from "@/lib/format";

const PROFILE_FIELDS = ["name", "phone", "address", "businessName", "businessDescription"];
const PHONE_RE = /^[+()\-\s\d]{6,20}$/;
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export default function ProfileSettingsPage() {
  const { user, authedApi, setUser, isApprovedSeller } = useAuth();
  const fileRef = useRef(null);

  const [avatar, setAvatar] = useState(user?.profileImage || "");
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [serverError, setServerError] = useState("");

  const schema = useMemo(() => {
    const shape = {
      name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name must be at most 80 characters"),
      phone: z
        .string()
        .trim()
        .refine((value) => value === "" || PHONE_RE.test(value), "Enter a valid phone number (6–20 digits)"),
      address: z.string().trim().max(300, "Address must be at most 300 characters"),
    };
    if (isApprovedSeller) {
      shape.businessName = z
        .string()
        .trim()
        .min(2, "Business name must be at least 2 characters")
        .max(100, "Business name must be at most 100 characters");
      shape.businessDescription = z.string().trim().max(1000, "Business description must be at most 1000 characters");
    }
    return z.object(shape);
  }, [isApprovedSeller]);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
      address: user?.address || "",
      businessName: user?.businessName || "",
      businessDescription: user?.businessDescription || "",
    },
  });

  const watchedName = watch("name");

  const handleAvatarFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) {
      toast.error("Please choose a PNG, JPG, WEBP or GIF image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error("Profile photo must be 2 MB or smaller.");
      return;
    }
    setAvatarBusy(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      setAvatar(dataUrl);
      toast.success("Photo ready — press “Save changes” to apply it.");
    } catch (error) {
      toast.error(error?.message || "Could not read that image.");
    } finally {
      setAvatarBusy(false);
    }
  };

  const onSubmit = async (values) => {
    setServerError("");
    const payload = {
      name: values.name,
      phone: values.phone,
      address: values.address,
      profileImage: avatar || "",
    };
    if (isApprovedSeller) {
      payload.businessName = values.businessName;
      payload.businessDescription = values.businessDescription || "";
    }

    try {
      const data = await authedApi("/users/me", { method: "PATCH", body: payload });
      if (data?.user) setUser(data.user);
      reset({
        name: data?.user?.name ?? values.name,
        phone: data?.user?.phone ?? values.phone,
        address: data?.user?.address ?? values.address,
        businessName: data?.user?.businessName ?? values.businessName ?? "",
        businessDescription: data?.user?.businessDescription ?? values.businessDescription ?? "",
      });
      setAvatar(data?.user?.profileImage || "");
      toast.success(data?.message || "Profile updated successfully.");
    } catch (error) {
      const mapped = fieldErrors(error);
      let hasFieldError = false;
      Object.entries(mapped).forEach(([field, message]) => {
        if (PROFILE_FIELDS.includes(field)) {
          setError(field, { type: "server", message });
          hasFieldError = true;
        }
      });
      if (!hasFieldError) setServerError(error?.message || "Could not save your profile. Please try again.");
      toast.error(error?.message || "Could not save your profile.");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Panel
            title="Profile photo"
            description="A friendly face builds trust with buyers and sellers. PNG, JPG, WEBP or GIF up to 2 MB."
            icon={ImagePlus}
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative shrink-0">
                <Avatar src={avatar} name={watchedName || user.name} size="xl" ring />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-base-content">{user.name}</p>
                <p className="mt-0.5 truncate text-xs text-base-content/55">{user.email}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={avatarBusy}
                    className="btn-outline-brand !px-4 !py-2.5 text-xs"
                  >
                    {avatarBusy ? <Spinner /> : <ImagePlus className="h-4 w-4" />}
                    {avatar ? "Change photo" : "Upload photo"}
                  </button>
                  {avatar && (
                    <button
                      type="button"
                      onClick={() => setAvatar("")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove photo
                    </button>
                  )}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-base-content/45">
                  Your photo is stored securely and shown next to your listings, reviews and orders.
                </p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={handleAvatarFile}
              />
            </div>
          </Panel>

          <Panel
            title="Personal information"
            description="This is how other members see you and how sellers reach you about deliveries."
            icon={UserRound}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="field-label">
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Nusrat Jahan"
                  className="field-input"
                  aria-invalid={errors.name ? "true" : undefined}
                  {...register("name")}
                />
                {errors.name && <p className="field-error">{errors.name.message}</p>}
              </div>

              <div>
                <label htmlFor="profile-email" className="field-label">
                  Email address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user.email}
                  readOnly
                  disabled
                  className="field-input cursor-not-allowed bg-base-200/60 text-base-content/60"
                />
                <p className="mt-1 text-[11px] text-base-content/45">Your login email can&apos;t be changed here.</p>
              </div>

              <div>
                <label htmlFor="profile-phone" className="field-label">
                  Phone number <span className="font-normal text-base-content/45">(optional)</span>
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                  className="field-input"
                  aria-invalid={errors.phone ? "true" : undefined}
                  {...register("phone")}
                />
                {errors.phone && <p className="field-error">{errors.phone.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="profile-address" className="field-label">
                  Default address <span className="font-normal text-base-content/45">(optional)</span>
                </label>
                <textarea
                  id="profile-address"
                  rows={2}
                  autoComplete="street-address"
                  placeholder="House / road / area, city"
                  className="field-textarea"
                  aria-invalid={errors.address ? "true" : undefined}
                  {...register("address")}
                />
                {errors.address && <p className="field-error">{errors.address.message}</p>}
                <p className="mt-1 text-[11px] text-base-content/45">
                  We&apos;ll pre-fill this in checkout to save you time.
                </p>
              </div>
            </div>
          </Panel>

          {isApprovedSeller && (
            <Panel
              title="Business profile"
              description="Shown on your listings, seller card and the reviews buyers leave for you."
              icon={Building2}
            >
              <div className="space-y-4">
                <div>
                  <label htmlFor="profile-businessName" className="field-label">
                    Business name
                  </label>
                  <input
                    id="profile-businessName"
                    type="text"
                    placeholder="e.g. Rana Electronics"
                    className="field-input"
                    aria-invalid={errors.businessName ? "true" : undefined}
                    {...register("businessName")}
                  />
                  {errors.businessName && <p className="field-error">{errors.businessName.message}</p>}
                </div>
                <div>
                  <label htmlFor="profile-businessDescription" className="field-label">
                    About your business
                  </label>
                  <textarea
                    id="profile-businessDescription"
                    rows={4}
                    placeholder="What do you sell? How do you package and deliver items? How can buyers reach you?"
                    className="field-textarea"
                    aria-invalid={errors.businessDescription ? "true" : undefined}
                    {...register("businessDescription")}
                  />
                  {errors.businessDescription && <p className="field-error">{errors.businessDescription.message}</p>}
                  <p className="mt-1 text-[11px] text-base-content/45">
                    Buyers see this on every listing you publish — clear details help them buy with confidence.
                  </p>
                </div>
              </div>
            </Panel>
          )}

          {serverError && (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
              {serverError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-base-content/50">
              {isDirty || avatar !== (user.profileImage || "")
                ? "You have unsaved changes."
                : "Everything is up to date."}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  reset({
                    name: user.name || "",
                    phone: user.phone || "",
                    address: user.address || "",
                    businessName: user.businessName || "",
                    businessDescription: user.businessDescription || "",
                  });
                  setAvatar(user.profileImage || "");
                  setServerError("");
                }}
                disabled={isSubmitting}
                className="rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-sm font-bold text-base-content/75 transition hover:bg-base-200 disabled:opacity-60"
              >
                Reset
              </button>
              <button type="submit" disabled={isSubmitting || avatarBusy} className="btn-brand !py-2.5">
                {isSubmitting ? <Spinner /> : <Save className="h-4 w-4" />}
                {isSubmitting ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </form>

        {/* Summary sidebar */}
        <aside className="space-y-5">
          <Panel title="Account overview" icon={ShieldCheck} tone="bg-emerald-50 text-emerald-700">
            <div className="flex flex-col items-center text-center">
              <Avatar src={avatar} name={watchedName || user.name} size="xl" ring />
              <p className="mt-3 text-base font-extrabold text-base-content">{watchedName || user.name}</p>
              <p className="mt-0.5 text-xs text-base-content/50">{initials(user.name)} · Bechedaw member</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                <RoleBadge role={user.role} sellerStatus={user.sellerStatus} />
                {user.isBanned && (
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-800">
                    Suspended
                  </span>
                )}
              </div>
              {isApprovedSeller && (
                <div className="mt-3">
                  <StarRating value={user.ratingAverage} count={user.ratingCount} size={14} showValue />
                </div>
              )}
            </div>

            <div className="mt-5 space-y-2.5">
              <InfoRow label="Email" icon={Mail}>
                <span className="break-all">{user.email}</span>
              </InfoRow>
              <InfoRow label="Phone" icon={Phone}>
                {user.phone || <span className="font-normal text-base-content/40">Not added yet</span>}
              </InfoRow>
              <InfoRow label="Address" icon={MapPin}>
                {user.address || <span className="font-normal text-base-content/40">Not added yet</span>}
              </InfoRow>
              {user.createdAt && (
                <InfoRow label="Member since" icon={CalendarDays}>
                  {formatDate(user.createdAt)}
                </InfoRow>
              )}
              {isApprovedSeller && (
                <>
                  <InfoRow label="Seller rating" icon={Star}>
                    {Number(user.ratingAverage || 0) > 0
                      ? `${Number(user.ratingAverage).toFixed(1)} / 5 from ${user.ratingCount} review${user.ratingCount === 1 ? "" : "s"}`
                      : "No reviews yet"}
                  </InfoRow>
                  <InfoRow label="Business" icon={BadgeCheck}>
                    {user.businessName || <span className="font-normal text-base-content/40">Add a business name</span>}
                  </InfoRow>
                </>
              )}
              <InfoRow label="Saved items" icon={Heart}>
                {user.wishlistCount ?? 0} item{user.wishlistCount === 1 ? "" : "s"} on your wishlist
              </InfoRow>
            </div>
          </Panel>

          <div className="rounded-3xl border border-brand-700/15 bg-brand-50/70 p-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-800">Privacy first</p>
            <p className="mt-1.5 text-xs leading-relaxed text-base-content/65">
              Your email and phone number are only shared with the other party of a confirmed order so deliveries can
              be arranged. We never show them publicly on listings.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
