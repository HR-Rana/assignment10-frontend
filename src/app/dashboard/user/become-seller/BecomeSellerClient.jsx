"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileText,
  Hourglass,
  RefreshCw,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Store,
  Upload,
  XCircle,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { InfoRow, Panel } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { fieldErrors } from "@/lib/api";
import { formatDateTime } from "@/lib/format";

const DOC_RE = /^(image\/(png|jpe?g|webp)|application\/pdf)$/i;
const MAX_DOC_BYTES = 3 * 1024 * 1024;

const schema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(100, "Business name must be at most 100 characters"),
  businessDescription: z
    .string()
    .trim()
    .min(20, "Please describe your business in at least 20 characters")
    .max(1000, "Business description must be at most 1000 characters"),
});

function docIsImage(doc) {
  if (!doc) return false;
  if (/^data:image\//i.test(doc)) return true;
  if (/\.pdf(\?|$)/i.test(doc)) return false;
  return /^https?:\/\//i.test(doc) || /^\/images\//i.test(doc);
}

function DocumentPreview({ doc }) {
  if (!doc) return null;
  if (docIsImage(doc)) {
    return (
      <a
        href={doc}
        target="_blank"
        rel="noreferrer"
        className="block h-32 w-48 overflow-hidden rounded-xl border border-base-300 bg-sand-100 transition hover:border-brand-600/50"
        title="Open submitted document"
      >
        <SmartImage src={doc} alt="Submitted verification document" className="h-full w-full object-cover" />
      </a>
    );
  }
  return (
    <a
      href={doc}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-xl border border-base-300 bg-base-100 px-4 py-3 text-xs font-bold text-brand-800 transition hover:border-brand-600/50 hover:bg-brand-50"
    >
      <FileText className="h-4 w-4" /> Open submitted document (PDF)
    </a>
  );
}

const TRACKER_STEPS = [
  { key: "submitted", title: "Application submitted", icon: CheckCircle2 },
  { key: "review", title: "Admin review", icon: Hourglass },
  { key: "decision", title: "Final decision", icon: BadgeCheck },
];

function StatusTracker({ application }) {
  const status = application?.status || "pending";
  const currentIndex = status === "pending" ? 1 : 2;

  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {TRACKER_STEPS.map((step, index) => {
        const Icon = step.icon;
        const done = index < currentIndex || status === "approved";
        const active = index === currentIndex && status === "pending";
        const failed = index === 2 && status === "rejected";
        const tone = failed
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : done
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : active
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-base-300 bg-base-200/40 text-base-content/40";
        return (
          <li key={step.key} className={`rounded-2xl border px-4 py-3.5 ${tone}`}>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/70">
                {failed ? <XCircle className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-70">Step {index + 1}</p>
                <p className="truncate text-sm font-extrabold">{step.title}</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed opacity-80">
              {index === 0 && (application?.createdAt ? `Submitted ${formatDateTime(application.createdAt)}` : "Received by Bechedaw")}
              {index === 1 &&
                (status === "pending"
                  ? "Our team is checking your business details and document."
                  : status === "approved"
                    ? "Review completed — everything checked out."
                    : "Review completed — changes are needed before approval.")}
              {index === 2 &&
                (status === "approved"
                  ? "Approved. Your seller tools are unlocked."
                  : status === "rejected"
                    ? "Not approved this time. See the reason and re-apply below."
                    : "Usually within 24–48 hours. We'll notify you.")}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function ApplicationForm({ user, application, authedApi, setUser, onSubmitted }) {
  const fileRef = useRef(null);
  const existingDoc = application?.nidOrDocument || "";
  const canKeepExisting = Boolean(existingDoc);

  const [file, setFile] = useState(null);
  const [docError, setDocError] = useState("");
  const [serverError, setServerError] = useState("");
  const [keepExisting, setKeepExisting] = useState(canKeepExisting);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      businessName: application?.businessName || user.businessName || "",
      businessDescription: application?.businessDescription || user.businessDescription || "",
    },
  });

  const description = watch("businessDescription") || "";

  const handleFile = (event) => {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (!selected) return;
    setDocError("");
    if (!DOC_RE.test(selected.type)) {
      setDocError("Upload a PNG, JPG, WEBP image or a PDF file.");
      return;
    }
    if (selected.size > MAX_DOC_BYTES) {
      setDocError("Your document must be 3 MB or smaller.");
      return;
    }
    setFile(selected);
    setKeepExisting(false);
  };

  const onSubmit = async (values) => {
    setServerError("");
    setDocError("");
    const useExisting = keepExisting && canKeepExisting && !file;
    if (!file && !useExisting) {
      setDocError("Please upload a clear photo or PDF of your NID / verification document.");
      toast.error("A verification document is required.");
      return;
    }

    const formData = new FormData();
    formData.append("businessName", values.businessName);
    formData.append("businessDescription", values.businessDescription);
    if (useExisting) formData.append("nidOrDocument", existingDoc);
    else formData.append("document", file);

    try {
      const res = await authedApi("/seller/apply", { method: "POST", body: formData });
      if (res?.user) setUser(res.user);
      toast.success(res?.message || "Seller application submitted.");
      onSubmitted?.();
    } catch (error) {
      const mapped = fieldErrors(error);
      let hasFieldError = false;
      if (mapped.businessName) {
        setError("businessName", { type: "server", message: mapped.businessName });
        hasFieldError = true;
      }
      if (mapped.businessDescription) {
        setError("businessDescription", { type: "server", message: mapped.businessDescription });
        hasFieldError = true;
      }
      if (mapped.document || mapped.nidOrDocument) {
        setDocError(mapped.document || mapped.nidOrDocument);
        hasFieldError = true;
      }
      if (!hasFieldError) setServerError(error?.message || "Could not submit your application. Please try again.");
      if (error?.status === 409) toast.error(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="seller-businessName" className="field-label">
            Business / shop name
          </label>
          <input
            id="seller-businessName"
            type="text"
            placeholder="e.g. Rana Electronics"
            className="field-input"
            aria-invalid={errors.businessName ? "true" : undefined}
            {...register("businessName")}
          />
          {errors.businessName && <p className="field-error">{errors.businessName.message}</p>}
          <p className="mt-1 text-[11px] text-base-content/45">
            This name appears on your seller profile and every listing you publish.
          </p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="seller-businessDescription" className="field-label">
            Tell us about your business
          </label>
          <textarea
            id="seller-businessDescription"
            rows={5}
            placeholder="What do you sell? Where are you based? How do you pack and deliver items? At least 20 characters."
            className="field-textarea"
            aria-invalid={errors.businessDescription ? "true" : undefined}
            {...register("businessDescription")}
          />
          <div className="mt-1 flex items-center justify-between gap-2">
            {errors.businessDescription ? (
              <p className="field-error !mt-0">{errors.businessDescription.message}</p>
            ) : (
              <span />
            )}
            <span className={`text-[11px] ${description.length > 1000 ? "font-bold text-rose-600" : "text-base-content/40"}`}>
              {description.length}/1000
            </span>
          </div>
        </div>

        <div className="sm:col-span-2">
          <p className="field-label">Verification document (NID / passport / trade licence)</p>

          {canKeepExisting && keepExisting && !file && (
            <div className="mb-3 flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-200/30 p-3.5 sm:flex-row sm:items-center">
              <DocumentPreview doc={existingDoc} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-base-content">Previous document kept</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-base-content/55">
                  We&apos;ll re-use the document from your last application. Upload a new file below if you&apos;d like to
                  replace it.
                </p>
                <button
                  type="button"
                  onClick={() => setKeepExisting(false)}
                  className="mt-2 text-[11px] font-bold text-rose-700 underline underline-offset-2"
                >
                  Remove document
                </button>
              </div>
            </div>
          )}

          {file ? (
            <div className="flex items-center gap-3 rounded-2xl border border-brand-700/20 bg-brand-50 px-4 py-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-base-content">{file.name}</p>
                <p className="text-[11px] text-base-content/50">
                  {(file.size / 1024).toFixed(0)} KB · {file.type === "application/pdf" ? "PDF document" : "Image"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setKeepExisting(canKeepExisting);
                }}
                className="text-xs font-bold text-rose-700 hover:underline"
              >
                Remove
              </button>
            </div>
          ) : (
            !(canKeepExisting && keepExisting) && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-base-300 bg-base-200/25 px-5 py-7 text-center transition hover:border-brand-600/50 hover:bg-brand-50/50"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Upload className="h-5 w-5" />
                </span>
                <span className="text-sm font-extrabold text-base-content">Click to upload your document</span>
                <span className="text-[11px] text-base-content/50">PNG, JPG, WEBP or PDF · up to 3 MB</span>
              </button>
            )
          )}

          {file && (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-2 text-[11px] font-bold text-brand-700 underline underline-offset-2"
            >
              Choose a different file
            </button>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            className="hidden"
            onChange={handleFile}
          />
          {docError && <p className="field-error">{docError}</p>}
          <p className="mt-1 text-[11px] leading-relaxed text-base-content/45">
            Only admins can see this document — it is never shown publicly. Make sure the photo is clear and all four
            corners are visible.
          </p>
        </div>
      </div>

      {serverError && (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
          {serverError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-base-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-1.5 text-xs text-base-content/50">
          <ShieldCheck className="h-4 w-4 text-brand-700" /> Free to apply · reviewed by a real admin
        </p>
        <button type="submit" disabled={isSubmitting} className="btn-coral !px-5 !py-3">
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Submitting
              application…
            </>
          ) : (
            <>
              <Store className="h-4 w-4" /> {canKeepExisting ? "Re-submit application" : "Submit application"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default function BecomeSellerClient() {
  const searchParams = useSearchParams();
  const welcome = searchParams.get("welcome") === "1";
  const { user, authedApi, setUser } = useAuth();

  const { data, loading, error, reload } = useFetch(() => authedApi("/seller/application"), []);

  if (loading && !data) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-36" />
        <div className="soft-card space-y-3 p-6">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-full max-w-lg" />
          <Skeleton className="h-4 w-3/4 max-w-md" />
        </div>
        <div className="soft-card space-y-4 p-6">
          <Skeleton className="h-5 w-40" />
          <div className="grid gap-3 sm:grid-cols-3">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return <ErrorState error={error} onRetry={reload} title="We couldn't load your seller application" />;
  }

  if (!user) return null;

  const application = data?.application || null;
  const appStatus = application?.status || null;
  const isApproved = (user.role === "seller" && user.sellerStatus === "approved") || appStatus === "approved";
  const isPending = !isApproved && appStatus === "pending";
  const isRejected = !isApproved && appStatus === "rejected";
  const isPendingAccountWithoutApplication = !isApproved && !application && user.role === "seller" && user.sellerStatus === "pending";

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-neutral p-6 text-white shadow-xl sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-coral-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/85 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Seller onboarding
            </span>
            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-[2rem]">
              {isApproved
                ? "You're a verified Bechedaw seller!"
                : isPending
                  ? "Your application is with our team"
                  : isRejected
                    ? "Let's fix a few things and try again"
                    : "Become a Bechedaw seller"}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
              {isApproved
                ? "Your seller tools are unlocked. Publish your first listing and start reaching buyers across Bangladesh."
                : isPending
                  ? "We've received your details and document. An admin will review them — you'll get a notification with the decision."
                  : isRejected
                    ? "Your previous application wasn't approved. Check the reason below, update your details and re-submit — there's no waiting period."
                    : "Tell us about your business and upload a verification document. Once an admin approves your application, you can publish listings on Bechedaw."}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            {isApproved ? (
              <>
                <Link href="/dashboard/seller/listings/new" className="btn-coral !px-5 !py-3">
                  Add your first listing <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard/seller"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
                >
                  Seller dashboard
                </Link>
              </>
            ) : (
              <Link
                href="/become-seller#guidelines"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
              >
                <ScrollText className="h-4 w-4" /> Seller guidelines
              </Link>
            )}
          </div>
        </div>
      </section>

      {welcome && !isApproved && (
        <div className="flex items-start gap-3 rounded-2xl border border-brand-700/20 bg-brand-50 px-4 py-3.5 text-sm leading-relaxed text-brand-900">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-coral-500" />
          <p>
            <strong>Welcome to Bechedaw!</strong>{" "}
            {isPending
              ? "Your seller account is ready and your application is being reviewed."
              : "Your seller account is ready. Complete the short application below to get verified — your buyer account keeps working normally in the meantime."}
          </p>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          {/* Approved */}
          {isApproved && (
            <Panel title="Application approved" icon={BadgeCheck} tone="bg-emerald-50 text-emerald-700">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
                  <BadgeCheck className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-base-content">
                    {user.businessName || application?.businessName || "Your shop"} is live
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-base-content/60">
                    Listings you create go through a quick admin check before appearing in the marketplace. Keep your
                    business profile, photos and descriptions accurate to build buyer trust.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href="/dashboard/seller/listings/new" className="btn-brand !px-4 !py-2.5 text-xs">
                      Create a listing <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link href="/dashboard/seller/listings" className="btn-outline-brand !px-4 !py-2.5 text-xs">
                      Manage listings
                    </Link>
                    <Link href="/dashboard/seller" className="btn-outline-brand !px-4 !py-2.5 text-xs">
                      Seller overview
                    </Link>
                  </div>
                </div>
              </div>
              {application && <div className="mt-5"><StatusTracker application={application} /></div>}
            </Panel>
          )}

          {/* Pending with application */}
          {isPending && application && (
            <>
              <Panel
                title="Application under review"
                description="You don't need to do anything right now. We'll notify you as soon as an admin reviews your application."
                icon={Clock}
                tone="bg-amber-50 text-amber-700"
                action={
                  <button
                    type="button"
                    onClick={reload}
                    className="inline-flex items-center gap-1.5 rounded-full border border-base-300 bg-base-100 px-3.5 py-1.5 text-xs font-bold text-base-content/65 transition hover:border-brand-600/40 hover:text-brand-800"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Check status
                  </button>
                }
              >
                <StatusTracker application={application} />
              </Panel>

              <Panel title="What you submitted" icon={Store}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoRow label="Business name">{application.businessName}</InfoRow>
                  <InfoRow label="Submitted on">{application.createdAt ? formatDateTime(application.createdAt) : "—"}</InfoRow>
                  <InfoRow label="Business description" className="sm:col-span-2">
                    <span className="whitespace-pre-line font-medium leading-relaxed">{application.businessDescription}</span>
                  </InfoRow>
                </div>
                <div className="mt-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">Verification document</p>
                  <div className="mt-2">
                    <DocumentPreview doc={application.nidOrDocument} />
                  </div>
                </div>
              </Panel>
            </>
          )}

          {/* Rejected */}
          {isRejected && (
            <div className="rounded-3xl border border-rose-200 bg-rose-50/80 p-5 sm:p-6" role="alert">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                  <XCircle className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-rose-900">Your application wasn&apos;t approved</h2>
                  <p className="mt-1 text-sm leading-relaxed text-rose-800/85">
                    <span className="font-bold">Reason from the admin:</span>{" "}
                    {application?.rejectionReason || "Your application did not meet our current seller requirements."}
                  </p>
                  {application?.reviewedAt && (
                    <p className="mt-1.5 text-[11px] text-rose-700/70">Reviewed {formatDateTime(application.reviewedAt)}</p>
                  )}
                  <p className="mt-2.5 text-xs leading-relaxed text-rose-800/80">
                    You can update your details below and re-submit straight away. Your account remains a normal buyer
                    account until an application is approved.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Application form */}
          {!isApproved && !isPending && (
            <Panel
              title={isRejected ? "Update and re-submit your application" : "Seller application"}
              description={
                isRejected
                  ? "Edit the details that need attention, replace the document if required, and send it back for review."
                  : "All fields are required. Your document is stored securely and only visible to admins."
              }
              icon={Store}
              tone="bg-coral-50 text-coral-600"
            >
              {isPendingAccountWithoutApplication && (
                <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    Your seller account is created and waiting for verification. Submit the form below to finish your
                    application.
                  </p>
                </div>
              )}
              <ApplicationForm
                user={user}
                application={application}
                authedApi={authedApi}
                setUser={setUser}
                onSubmitted={reload}
              />
            </Panel>
          )}
        </div>

        {/* Side info */}
        <aside className="space-y-5">
          <Panel title="Why sell on Bechedaw?" icon={Sparkles} tone="bg-amber-50 text-amber-700">
            <ul className="space-y-3">
              {[
                {
                  title: "Reach buyers everywhere",
                  text: "Your listings appear in search, category pages and recommendations to shoppers across Bangladesh.",
                },
                {
                  title: "Verified payments",
                  text: "Buyers pay through server-verified checkout, so you know an order is genuine before you ship.",
                },
                {
                  title: "Build trust with reviews",
                  text: "Delivered orders can be reviewed — great service turns into a strong seller rating on every listing.",
                },
                {
                  title: "Free to list",
                  text: "Applying is free, and so is publishing listings. Keep more of every sale.",
                },
              ].map((benefit) => (
                <li key={benefit.title} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-extrabold text-base-content">{benefit.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-base-content/55">{benefit.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="What happens after approval?" icon={BadgeCheck}>
            <ol className="space-y-3 text-xs leading-relaxed text-base-content/65">
              <li className="flex gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-[11px] font-extrabold text-white">
                  1
                </span>
                <span>
                  <strong className="text-base-content">Publish listings.</strong> Add photos, a clear description, price
                  and condition from your seller dashboard.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-[11px] font-extrabold text-white">
                  2
                </span>
                <span>
                  <strong className="text-base-content">Quick admin check.</strong> New and edited listings go live after
                  an admin approves them.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-[11px] font-extrabold text-white">
                  3
                </span>
                <span>
                  <strong className="text-base-content">Ship & get paid.</strong> Paid orders appear in Sales &amp; Orders —
                  mark them shipped, then delivered once the buyer receives the item.
                </span>
              </li>
            </ol>
          </Panel>

          <div className="rounded-3xl border border-brand-700/15 bg-brand-50/70 p-5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-800">
              <ShieldCheck className="h-4 w-4" /> Document safety
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-base-content/65">
              Verification documents are only used to confirm your identity and are never shown on your public seller
              profile or listings. You can read more in our{" "}
              <Link href="/terms#privacy" className="font-bold text-brand-800 underline underline-offset-2">
                privacy policy
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
