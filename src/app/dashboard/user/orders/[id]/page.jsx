"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  Mail,
  MapPin,
  MessageSquareQuote,
  Package,
  Phone,
  Star,
  Store,
  Truck,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import SmartImage from "@/components/ui/SmartImage";
import StarRating from "@/components/ui/StarRating";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { ConditionBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton, Spinner } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { InfoRow, Panel } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { useCheckout } from "@/lib/useCheckout";
import { fieldErrors } from "@/lib/api";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  SAFETY_TIPS,
  dashboardHomeFor,
} from "@/lib/constants";
import { formatBDT, formatDateTime, imageUrl, shortId, titleCase } from "@/lib/format";

const TIMELINE_DOTS = {
  pending: "bg-amber-500",
  confirmed: "bg-sky-500",
  shipped: "bg-indigo-500",
  delivered: "bg-emerald-500",
  cancelled: "bg-slate-400",
  refunded: "bg-violet-500",
};

const PAYMENT_RECORD_LABELS = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const reviewSchema = z.object({
  rating: z.coerce.number().int("Rating must be a whole number").min(1, "Pick a rating from 1 to 5 stars").max(5),
  comment: z
    .string()
    .trim()
    .min(3, "Please write at least 3 characters")
    .max(1000, "Your review must be at most 1000 characters"),
});

function ReviewForm({ orderId, sellerName, onSubmitted }) {
  const { authedApi } = useAuth();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(reviewSchema), defaultValues: { rating: 0, comment: "" } });

  const rating = Number(watch("rating") || 0);
  const comment = watch("comment") || "";

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const res = await authedApi("/reviews", {
        method: "POST",
        body: { orderId, rating: values.rating, comment: values.comment },
      });
      toast.success(res.message || "Thank you! Your review has been published.");
      onSubmitted?.();
    } catch (error) {
      const mapped = fieldErrors(error);
      let hasFieldError = false;
      Object.entries(mapped).forEach(([field, message]) => {
        if (field === "rating" || field === "comment") {
          setError(field, { type: "server", message });
          hasFieldError = true;
        }
      });
      if (!hasFieldError) setServerError(error?.message || "Could not publish your review. Please try again.");
    }
  };

  return (
    <form id="review" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <p className="field-label">Your rating</p>
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating out of 5 stars">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              onClick={() => setValue("rating", value, { shouldValidate: true, shouldDirty: true })}
              className="rounded-lg p-0.5 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              <Star
                className={`h-8 w-8 transition ${value <= rating ? "fill-amber-400 text-amber-400" : "fill-sand-100 text-sand-300"}`}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-bold text-base-content/55">
            {rating > 0 ? `${rating} / 5` : "Tap to rate"}
          </span>
        </div>
        {errors.rating && <p className="field-error">{errors.rating.message}</p>}
      </div>

      <div>
        <label htmlFor="review-comment" className="field-label">
          Your review
        </label>
        <textarea
          id="review-comment"
          rows={4}
          placeholder={`How was your experience with ${sellerName || "the seller"}? Was the item as described?`}
          className="field-textarea"
          aria-invalid={errors.comment ? "true" : undefined}
          {...register("comment")}
        />
        <div className="mt-1 flex items-center justify-between gap-2">
          {errors.comment ? <p className="field-error !mt-0">{errors.comment.message}</p> : <span />}
          <span className={`text-[11px] ${comment.length > 1000 ? "font-bold text-rose-600" : "text-base-content/40"}`}>
            {comment.length}/1000
          </span>
        </div>
      </div>

      {serverError && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800" role="alert">
          {serverError}
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className="btn-brand !px-5 !py-2.5">
        {isSubmitting ? <Spinner /> : <MessageSquareQuote className="h-4 w-4" />}
        {isSubmitting ? "Publishing…" : "Publish review"}
      </button>
    </form>
  );
}

function ContactCard({ person, fallbackName, subtitle, icon: Icon }) {
  if (!person) {
    return (
      <div className="rounded-2xl border border-dashed border-base-300 px-4 py-4 text-xs text-base-content/50">
        Contact details are not available for this account.
      </div>
    );
  }
  const displayName = person.businessName || person.name || fallbackName;
  return (
    <div className="rounded-2xl border border-base-200 bg-base-200/25 p-4">
      <div className="flex items-center gap-3">
        <Avatar src={person.profileImage} name={person.name} size="md" ring />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-base-content">{displayName}</p>
          <p className="flex items-center gap-1 text-[11px] font-semibold text-base-content/50">
            <Icon className="h-3 w-3" /> {subtitle}
          </p>
        </div>
      </div>
      <div className="mt-3 space-y-1.5 text-xs">
        {person.phone && (
          <a href={`tel:${person.phone}`} className="flex items-center gap-2 font-semibold text-base-content/75 hover:text-brand-800">
            <Phone className="h-3.5 w-3.5 shrink-0 text-brand-700" /> {person.phone}
          </a>
        )}
        {person.email && (
          <a href={`mailto:${person.email}`} className="flex items-center gap-2 break-all font-semibold text-base-content/75 hover:text-brand-800">
            <Mail className="h-3.5 w-3.5 shrink-0 text-brand-700" /> {person.email}
          </a>
        )}
        {person.address && (
          <p className="flex items-start gap-2 font-medium text-base-content/60">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" /> <span>{person.address}</span>
          </p>
        )}
        {!person.phone && !person.email && !person.address && (
          <p className="text-base-content/45">No contact details added yet.</p>
        )}
      </div>
      {person.role === "seller" && (
        <div className="mt-3 border-t border-base-200 pt-2.5">
          <StarRating value={person.ratingAverage} count={person.ratingCount} size={13} showValue />
        </div>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  const params = useParams();
  const id = params?.id;
  const { authedApi } = useAuth();
  const { pay, payingOrderId } = useCheckout();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [deliverOpen, setDeliverOpen] = useState(false);
  const [delivering, setDelivering] = useState(false);

  const { data, loading, error, reload } = useFetch(
    () => authedApi(`/orders/${id}`),
    [id],
    { enabled: Boolean(id) },
  );

  const order = data?.order;
  const viewer = data?.viewer;

  const sortedHistory = useMemo(() => {
    const history = [...(order?.statusHistory || [])];
    history.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
    return history;
  }, [order?.statusHistory]);

  if (loading && !data) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-36" />
        <div className="soft-card space-y-3 p-6">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-56 max-w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            <div className="soft-card space-y-4 p-6">
              <Skeleton className="h-5 w-32" />
              <div className="flex gap-4">
                <Skeleton className="h-24 w-24 rounded-2xl" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            </div>
            <div className="soft-card space-y-3 p-6">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-16 w-full rounded-2xl" />
            </div>
          </div>
          <div className="soft-card space-y-3 p-6">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/user/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to my orders
        </Link>
        <ErrorState error={error} onRetry={reload} title="We couldn't open this order" />
      </div>
    );
  }

  if (!order) return null;

  const isBuyer = Boolean(viewer?.isBuyer);
  const isSeller = Boolean(viewer?.isSeller);
  const isAdmin = Boolean(viewer?.isAdmin);
  const backHref = isSeller ? "/dashboard/seller/orders" : isAdmin ? "/dashboard/admin/orders" : "/dashboard/user/orders";
  const backLabel = isSeller ? "Back to sales" : isAdmin ? "Back to all orders" : "Back to my orders";

  const snapshot = order.listingSnapshot || {};
  const shipping = order.shippingAddress || {};
  const seller = order.seller;
  const buyer = order.buyer;
  const sellerName = seller?.businessName || seller?.name || "the seller";

  const canPay = isBuyer && order.status === "pending" && order.paymentStatus === "unpaid";
  const canCancel = canPay;
  const canConfirmDelivery = isBuyer && order.status === "shipped";
  const canReview = isBuyer && order.status === "delivered" && order.paymentStatus === "paid" && !order.review;
  const paying = payingOrderId === order.id;

  const listingHref =
    order.listing && order.listing.status === "approved" && !order.listing.isDeleted
      ? `/listings/${order.listing.id}`
      : null;

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await authedApi(`/orders/${order.id}/cancel`, { method: "POST" });
      toast.success(res.message || "Order cancelled.");
      setCancelOpen(false);
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not cancel this order.");
    } finally {
      setCancelling(false);
    }
  };

  const handleDeliver = async () => {
    setDelivering(true);
    try {
      const res = await authedApi(`/orders/${order.id}/deliver`, { method: "POST" });
      toast.success(res.message || "Order marked as delivered.");
      setDeliverOpen(false);
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not confirm delivery.");
    } finally {
      setDelivering(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={backHref} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}
        </Link>
        {isBuyer && (
          <Link href={dashboardHomeFor({ role: isBuyer ? "user" : "seller" })} className="text-xs font-bold text-base-content/50 hover:text-brand-800">
            Buyer dashboard
          </Link>
        )}
      </div>

      {/* Header */}
      <section className="soft-card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-brand-500/10 blur-2xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-700">Order details</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
              Order #{shortId(order.id)}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
              <StatusBadge status={order.paymentStatus} label={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
              <span className="text-[11px] text-base-content/45">Placed {formatDateTime(order.createdAt)}</span>
            </div>
            {order.updatedAt && order.updatedAt !== order.createdAt && (
              <p className="mt-1 text-[11px] text-base-content/40">Last updated {formatDateTime(order.updatedAt)}</p>
            )}
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
            <div className="rounded-2xl border border-brand-700/15 bg-brand-50 px-4 py-3 sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">Order total</p>
              <p className="text-2xl font-extrabold tracking-tight text-brand-900">{formatBDT(order.amount)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {canPay && (
                <button type="button" onClick={() => pay(order.id)} disabled={paying} className="btn-coral !px-5 !py-2.5 text-sm">
                  {paying ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Opening gateway…
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" /> Pay {formatBDT(order.amount)}
                    </>
                  )}
                </button>
              )}
              {canConfirmDelivery && (
                <button type="button" onClick={() => setDeliverOpen(true)} className="btn-brand !px-5 !py-2.5 text-sm">
                  <CheckCircle2 className="h-4 w-4" /> Confirm delivery received
                </button>
              )}
              {canCancel && (
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-100"
                >
                  <XCircle className="h-4 w-4" /> Cancel order
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Contextual banners */}
        {canConfirmDelivery && (
          <div className="relative mt-5 flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs leading-relaxed text-indigo-900">
            <Truck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>{sellerName}</strong> marked this order as shipped. Once the item is in your hands, confirm delivery
              so the seller gets paid and you can leave a review.
            </p>
          </div>
        )}
        {isBuyer && order.status === "delivered" && order.paymentStatus === "paid" && !order.review && (
          <div className="relative mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
            <Star className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Delivery confirmed — thank you! Share your experience below to help other buyers on Bechedaw.{" "}
              <a href="#review" className="font-bold underline">
                Leave a review
              </a>
            </p>
          </div>
        )}
        {order.status === "cancelled" && (
          <div className="relative mt-5 flex items-start gap-3 rounded-2xl border border-base-300 bg-base-200/50 px-4 py-3 text-xs leading-relaxed text-base-content/70">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p>This order was cancelled before payment. No money was charged and the listing is available again.</p>
          </div>
        )}
        {order.status === "refunded" && (
          <div className="relative mt-5 flex items-start gap-3 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs leading-relaxed text-violet-900">
            <Wallet className="mt-0.5 h-4 w-4 shrink-0" />
            <p>This order was refunded by Bechedaw support. The refunded amount is recorded in your payment history.</p>
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Left column */}
        <div className="space-y-5">
          <Panel title="Item" icon={Package}>
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-sand-200 sm:h-24 sm:w-28">
                <SmartImage
                  src={imageUrl(snapshot.image)}
                  alt={snapshot.title || "Ordered item"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-extrabold leading-snug text-base-content">{snapshot.title || "Bechedaw item"}</h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {snapshot.condition && <ConditionBadge condition={snapshot.condition} />}
                  {snapshot.location && <span className="text-xs text-base-content/50">{snapshot.location}</span>}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-lg font-extrabold text-brand-900">{formatBDT(order.amount)}</p>
                  {listingHref ? (
                    <Link href={listingHref} className="text-xs font-bold text-brand-700 underline-offset-2 hover:underline">
                      View listing
                    </Link>
                  ) : (
                    <span className="text-[11px] text-base-content/40">Listing is no longer available</span>
                  )}
                </div>
                {order.listing && order.listing.price !== order.amount && (
                  <p className="mt-1 text-[11px] text-base-content/45">
                    You paid the price locked in when you ordered — the listing price may have changed since.
                  </p>
                )}
              </div>
            </div>
            {order.notes && (
              <div className="mt-4 rounded-2xl border border-base-200 bg-base-200/30 px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">Note for the seller</p>
                <p className="mt-1 text-sm leading-relaxed text-base-content/75">{order.notes}</p>
              </div>
            )}
          </Panel>

          <Panel title="Delivery address" icon={MapPin}>
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoRow label="Recipient" icon={UserRound}>
                {shipping.fullName || "—"}
              </InfoRow>
              <InfoRow label="Phone" icon={Phone}>
                {shipping.phone || "—"}
              </InfoRow>
              <InfoRow label="Address" icon={MapPin} className="sm:col-span-2">
                {shipping.address || "—"}
              </InfoRow>
              <InfoRow label="City" icon={Store}>
                {shipping.city || "—"}
              </InfoRow>
              <InfoRow label="Postcode" icon={Package}>
                {shipping.postcode || "—"}
              </InfoRow>
            </div>
          </Panel>

          <Panel title="Order timeline" description="Every status change on this order, newest at the bottom." icon={Truck}>
            {sortedHistory.length === 0 ? (
              <p className="text-sm text-base-content/50">No status updates recorded yet.</p>
            ) : (
              <ol className="space-y-0">
                {sortedHistory.map((entry, index) => {
                  const last = index === sortedHistory.length - 1;
                  return (
                    <li key={`${entry.status}-${entry.at}-${index}`} className="relative flex gap-3.5 pb-5 last:pb-0">
                      {!last && <span className="absolute left-[7px] top-4 h-[calc(100%-12px)] w-0.5 bg-base-200" aria-hidden="true" />}
                      <span
                        className={`relative mt-1 h-4 w-4 shrink-0 rounded-full border-[3px] border-base-100 shadow ${TIMELINE_DOTS[entry.status] || "bg-slate-400"}`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <p className="text-sm font-extrabold text-base-content">
                            {ORDER_STATUS_LABELS[entry.status] || titleCase(entry.status)}
                          </p>
                          <span className="text-[11px] text-base-content/45">{formatDateTime(entry.at)}</span>
                        </div>
                        {entry.note && <p className="mt-0.5 text-xs leading-relaxed text-base-content/60">{entry.note}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Panel>

          {/* Review */}
          {(order.review || canReview || isBuyer) && (
            <Panel
              title={order.review ? "Review" : "Leave a review"}
              description={
                order.review
                  ? "Verified feedback linked to this order."
                  : "Reviews can be left once the order is delivered and paid."
              }
              icon={MessageSquareQuote}
            >
              {order.review ? (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StarRating value={order.review.rating} size={16} showValue />
                    <span className="text-[11px] text-base-content/45">{formatDateTime(order.review.createdAt)}</span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-base-content/80">{order.review.comment}</p>
                </div>
              ) : canReview ? (
                <ReviewForm orderId={order.id} sellerName={sellerName} onSubmitted={reload} />
              ) : (
                <p className="text-sm leading-relaxed text-base-content/55">
                  {order.status === "pending" && "Complete payment and wait for delivery to unlock reviews."}
                  {order.status === "confirmed" && "Once the seller ships and you confirm delivery, you can review this purchase."}
                  {order.status === "shipped" && "Confirm that you received the item to unlock the review form."}
                  {order.status === "cancelled" && "Cancelled orders can't be reviewed."}
                  {order.status === "refunded" && "Refunded orders can't be reviewed."}
                  {order.status === "delivered" && order.paymentStatus !== "paid" && "Only paid orders can be reviewed."}
                </p>
              )}
            </Panel>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {isBuyer && (
            <Panel title="Seller" description="Contact the seller about shipping or pickup." icon={Store} tone="bg-coral-50 text-coral-600">
              <ContactCard person={seller} fallbackName="Bechedaw seller" subtitle="Seller" icon={Store} />
            </Panel>
          )}

          {!isBuyer && (
            <Panel title="Buyer" description="Delivery contact for this order." icon={UserRound} tone="bg-sky-50 text-sky-700">
              <ContactCard person={buyer} fallbackName="Bechedaw buyer" subtitle="Buyer" icon={UserRound} />
            </Panel>
          )}

          {isSeller && (
            <Panel title="Seller" icon={Store} tone="bg-coral-50 text-coral-600">
              <ContactCard person={seller} fallbackName="Bechedaw seller" subtitle="Seller (you)" icon={Store} />
            </Panel>
          )}

          <Panel title="Payments" description="Server-verified payment attempts for this order." icon={Wallet}>
            {!order.payments || order.payments.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-base-300 px-4 py-6 text-center">
                <p className="text-sm font-bold text-base-content/65">No payment attempts yet</p>
                <p className="mt-1 text-xs text-base-content/45">
                  {canPay ? "Use the Pay button above to complete checkout." : "Nothing has been charged for this order."}
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {order.payments.map((payment) => (
                  <li key={payment.id} className="rounded-2xl border border-base-200 bg-base-200/25 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-base-content">{formatBDT(payment.amount)}</span>
                      <StatusBadge
                        status={payment.status}
                        label={PAYMENT_RECORD_LABELS[payment.status] || titleCase(payment.status)}
                      />
                    </div>
                    <div className="mt-2 space-y-1 text-[11px] text-base-content/55">
                      <p>
                        <span className="font-bold text-base-content/70">Method:</span> {titleCase(payment.method || "gateway")}
                      </p>
                      <p className="break-all">
                        <span className="font-bold text-base-content/70">Transaction:</span> {payment.transactionId}
                      </p>
                      <p>
                        {payment.paidAt ? `Paid ${formatDateTime(payment.paidAt)}` : `Started ${formatDateTime(payment.createdAt)}`}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <div className="rounded-3xl border border-brand-700/15 bg-brand-50/70 p-5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-800">Stay safe</p>
            <ul className="mt-2.5 space-y-2">
              {SAFETY_TIPS.slice(0, 3).map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-xs leading-relaxed text-base-content/65">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" /> {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this order?"
        description="The order will be cancelled before payment. You can always start a new checkout from the listing later."
        confirmLabel={cancelling ? "Cancelling…" : "Yes, cancel order"}
        cancelLabel="Keep order"
        tone="danger"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />

      <ConfirmDialog
        open={deliverOpen}
        title="Confirm you received this item?"
        description={`This tells ${sellerName} that the item arrived safely. You'll be able to leave a review right after.`}
        confirmLabel={delivering ? "Confirming…" : "Yes, I received it"}
        cancelLabel="Not yet"
        tone="brand"
        loading={delivering}
        onConfirm={handleDeliver}
        onCancel={() => setDeliverOpen(false)}
      />
    </div>
  );
}
