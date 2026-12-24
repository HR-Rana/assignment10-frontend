"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Lock, ShieldCheck, ShoppingBag } from "lucide-react";
import Modal from "@/components/ui/Modal";
import SmartImage from "@/components/ui/SmartImage";
import { Spinner } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { api, fieldErrors } from "@/lib/api";
import { formatBDT, imageUrl } from "@/lib/format";

const schema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[+()\-\s\d]{6,20}$/, "Enter a valid phone number (6–20 digits)"),
  address: z.string().trim().min(5, "Please enter your full delivery address").max(300, "Address is too long"),
  city: z.string().trim().min(2, "City is required").max(80, "City name is too long"),
  postcode: z.string().trim().max(20, "Postcode is too long"),
  notes: z.string().trim().max(500, "Notes must be at most 500 characters"),
});

const FIELD_NAMES = ["fullName", "phone", "address", "city", "postcode", "notes"];

const EMPTY_VALUES = { fullName: "", phone: "", address: "", city: "", postcode: "", notes: "" };

export default function PurchaseDialog({ open, onClose, listing }) {
  const router = useRouter();
  const { user, authedApi } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [stage, setStage] = useState("form"); // "form" | "redirect"
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: EMPTY_VALUES });

  useEffect(() => {
    if (!open) return;
    setStage("form");
    setServerError("");
    setSubmitting(false);
    reset({
      fullName: user?.name || "",
      phone: user?.phone || "",
      address: user?.address || "",
      city: "",
      postcode: "",
      notes: "",
    });
  }, [open, user, reset]);

  const onSubmit = async (values) => {
    if (!listing?.id) return;
    setSubmitting(true);
    setServerError("");
    try {
      // 1. Create (or resume) the order — the amount is computed on the server from the listing.
      const orderRes = await authedApi("/orders", {
        method: "POST",
        body: {
          listingId: listing.id,
          shippingAddress: {
            fullName: values.fullName,
            phone: values.phone,
            address: values.address,
            city: values.city,
            postcode: values.postcode,
          },
          notes: values.notes,
        },
      });
      const orderId = orderRes.order?.id;
      if (!orderId) throw new Error("The order could not be created. Please try again.");

      // 2. Ask the server for a payment session (mock gateway locally, SSLCommerz in production).
      const payment = await authedApi("/payments/checkout", { method: "POST", body: { orderId } });
      setStage("redirect");

      if (payment.mode === "mock" && payment.transactionId) {
        router.push(`/checkout/mock/${payment.transactionId}`);
        return;
      }
      if (payment.gatewayUrl) {
        window.location.assign(payment.gatewayUrl);
        return;
      }
      throw new Error("The payment gateway did not return a checkout URL.");
    } catch (error) {
      setStage("form");
      setSubmitting(false);
      const mapped = fieldErrors(error);
      let hasFieldError = false;
      Object.entries(mapped).forEach(([field, message]) => {
        const name = field.replace(/^shippingAddress\./, "");
        if (FIELD_NAMES.includes(name)) {
          setError(name, { type: "server", message });
          hasFieldError = true;
        }
      });
      if (!hasFieldError) {
        setServerError(error?.message || "Could not start checkout. Please try again.");
      }
      toast.error(error?.message || "Could not start checkout. Please try again.");
    }
  };

  if (!listing) return null;

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : onClose}
      closeOnBackdrop={!submitting}
      size="lg"
      title="Secure checkout"
      description="Confirm your delivery details. Payment is verified on Bechedaw's server before your order is confirmed."
    >
      {stage === "redirect" ? (
        <div className="flex flex-col items-center justify-center gap-3 py-10 text-center" role="status">
          <Spinner className="h-8 w-8 text-brand-700" />
          <p className="text-base font-extrabold text-base-content">Taking you to secure payment…</p>
          <p className="max-w-sm text-sm text-base-content/60">
            Please don&apos;t close this window. You&apos;ll return to Bechedaw once the payment is verified.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {/* Order summary */}
          <div className="flex items-center gap-4 rounded-2xl border border-base-300/80 bg-base-200/40 p-3.5">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-sand-200">
              <SmartImage src={imageUrl(listing.images)} alt={listing.title} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-base-content">{listing.title}</p>
              <p className="mt-0.5 truncate text-xs text-base-content/55">
                Sold by {listing.seller?.businessName || listing.seller?.name || "Bechedaw seller"}
              </p>
              <p className="mt-1 text-xs font-semibold text-base-content/50">Amount is calculated from the listing price</p>
            </div>
            <p className="shrink-0 text-lg font-extrabold text-brand-900">{formatBDT(listing.price)}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="ship-fullName" className="field-label">
                Full name
              </label>
              <input
                id="ship-fullName"
                type="text"
                autoComplete="name"
                placeholder="e.g. Nusrat Jahan"
                className="field-input"
                aria-invalid={errors.fullName ? "true" : undefined}
                {...register("fullName")}
              />
              {errors.fullName && <p className="field-error">{errors.fullName.message}</p>}
            </div>

            <div>
              <label htmlFor="ship-phone" className="field-label">
                Phone number
              </label>
              <input
                id="ship-phone"
                type="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                className="field-input"
                aria-invalid={errors.phone ? "true" : undefined}
                {...register("phone")}
              />
              {errors.phone && <p className="field-error">{errors.phone.message}</p>}
            </div>

            <div>
              <label htmlFor="ship-city" className="field-label">
                City
              </label>
              <input
                id="ship-city"
                type="text"
                autoComplete="address-level2"
                placeholder="e.g. Dhaka"
                className="field-input"
                aria-invalid={errors.city ? "true" : undefined}
                {...register("city")}
              />
              {errors.city && <p className="field-error">{errors.city.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ship-address" className="field-label">
                Full delivery address
              </label>
              <textarea
                id="ship-address"
                rows={2}
                autoComplete="street-address"
                placeholder="House / road / area, landmark"
                className="field-textarea"
                aria-invalid={errors.address ? "true" : undefined}
                {...register("address")}
              />
              {errors.address && <p className="field-error">{errors.address.message}</p>}
            </div>

            <div>
              <label htmlFor="ship-postcode" className="field-label">
                Postcode <span className="font-normal text-base-content/45">(optional)</span>
              </label>
              <input
                id="ship-postcode"
                type="text"
                autoComplete="postal-code"
                placeholder="e.g. 1205"
                className="field-input"
                aria-invalid={errors.postcode ? "true" : undefined}
                {...register("postcode")}
              />
              {errors.postcode && <p className="field-error">{errors.postcode.message}</p>}
            </div>

            <div>
              <label htmlFor="order-notes" className="field-label">
                Note for the seller <span className="font-normal text-base-content/45">(optional)</span>
              </label>
              <input
                id="order-notes"
                type="text"
                placeholder="Delivery time, pickup preference…"
                className="field-input"
                aria-invalid={errors.notes ? "true" : undefined}
                {...register("notes")}
              />
              {errors.notes && <p className="field-error">{errors.notes.message}</p>}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-brand-700/15 bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
            <p>
              You&apos;ll be redirected to the payment gateway to pay <strong>{formatBDT(listing.price)}</strong>. The
              order is only marked as paid after the server verifies the transaction — you can cancel an unpaid order
              anytime from your dashboard.
            </p>
          </div>

          {serverError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
              {serverError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-base-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-1.5 text-xs text-base-content/50">
              <Lock className="h-3.5 w-3.5" /> Secure, server-verified payment
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-sm font-bold text-base-content/75 transition hover:bg-base-200 disabled:opacity-60"
              >
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-coral !py-2.5">
                {submitting ? <Spinner /> : <ShoppingBag className="h-4 w-4" />}
                {submitting ? "Starting secure checkout…" : `Pay ${formatBDT(listing.price)}`}
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
