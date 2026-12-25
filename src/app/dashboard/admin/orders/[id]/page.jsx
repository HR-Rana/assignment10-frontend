"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CircleAlert,
  CircleCheck,
  CreditCard,
  ExternalLink,
  Mail,
  MapPin,
  Package,
  Phone,
  ReceiptText,
  RotateCcw,
  Star,
  Store,
  UserRound,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import SmartImage from "@/components/ui/SmartImage";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import StarRating from "@/components/ui/StarRating";
import { ConditionBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { InfoRow, Panel } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { formatBDT, formatDateTime, imageUrl, shortId, titleCase } from "@/lib/format";

const PAYMENT_RECORD_LABELS = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const TIMELINE_DOTS = {
  pending: "bg-amber-500",
  confirmed: "bg-sky-500",
  shipped: "bg-indigo-500",
  delivered: "bg-emerald-500",
  cancelled: "bg-slate-400",
  refunded: "bg-violet-500",
};

function ContactCard({ title, person, icon: Icon, emptyText, href }) {
  return (
    <div className="rounded-2xl border border-base-200 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-base-content/45">
          <Icon className="h-3.5 w-3.5" /> {title}
        </p>
        {href && (
          <Link href={href} className="text-[11px] font-bold text-brand-700 hover:underline">
            View account
          </Link>
        )}
      </div>
      {person ? (
        <div className="mt-2.5 space-y-2">
          <div className="flex items-center gap-2.5">
            <Avatar src={person.profileImage} name={person.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-base-content">{person.name}</p>
              {person.businessName && <p className="truncate text-[11px] font-semibold text-brand-700">{person.businessName}</p>}
            </div>
          </div>
          {person.phone && (
            <a href={`tel:${person.phone}`} className="flex items-center gap-2 text-xs font-semibold text-base-content/70 hover:text-brand-800">
              <Phone className="h-3.5 w-3.5 shrink-0 text-brand-700" /> {person.phone}
            </a>
          )}
          {person.email && (
            <a href={`mailto:${person.email}`} className="flex items-center gap-2 break-all text-xs font-semibold text-base-content/70 hover:text-brand-800">
              <Mail className="h-3.5 w-3.5 shrink-0 text-brand-700" /> {person.email}
            </a>
          )}
          {person.address && <p className="text-[11px] leading-relaxed text-base-content/50">{person.address}</p>}
        </div>
      ) : (
        <p className="mt-2 text-xs text-base-content/45">{emptyText || "Account details unavailable."}</p>
      )}
    </div>
  );
}

export default function AdminOrderDetailPage() {
  const params = useParams();
  const id = params?.id;
  const { authedApi } = useAuth();
  const { data, loading, error, reload } = useFetch(() => authedApi(`/admin/orders/${id}`), [id], {
    enabled: Boolean(id),
  });

  const [refundOpen, setRefundOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [refunding, setRefunding] = useState(false);

  const order = data?.order || null;

  const timeline = useMemo(() => {
    if (!order) return [];
    return [...(order.statusHistory || [])].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  }, [order]);

  if (loading && !data) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-32" />
        <div className="soft-card space-y-3 p-6">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-6 w-52 rounded-full" />
        </div>
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <Skeleton className="h-44 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-56 rounded-3xl" />
            <Skeleton className="h-56 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/admin/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
        </Link>
        <ErrorState error={error} onRetry={reload} title="We couldn't load this order" />
      </div>
    );
  }

  if (!order) return null;

  const snapshot = order.listingSnapshot || {};
  const buyerId = order.buyer?.id || order.buyerId || "";
  const sellerId = order.seller?.id || order.sellerId || "";
  const isRefunded = order.status === "refunded" || order.paymentStatus === "refunded";
  const canRefund = order.paymentStatus === "paid" && !isRefunded;
  const liveListing = order.listing && !order.listing.isDeleted && order.listing.status === "approved";
  const refundEntry = [...(order.statusHistory || [])].reverse().find((entry) => entry.status === "refunded");

  const actorLabel = (byId) => {
    if (!byId) return "System";
    if (buyerId && byId === buyerId) return "Buyer";
    if (sellerId && byId === sellerId) return "Seller";
    return "Admin";
  };

  const openRefund = () => {
    setReason("");
    setRefundOpen(true);
  };

  const submitRefund = async () => {
    const trimmed = reason.trim();
    if (trimmed.length > 500) {
      toast.error("Refund reason must be 500 characters or fewer.");
      return;
    }
    setRefunding(true);
    try {
      const res = await authedApi(`/admin/orders/${order.id}/refund`, {
        method: "POST",
        body: { reason: trimmed },
      });
      toast.success(res?.message || "Order refunded.");
      setRefundOpen(false);
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not refund this order.");
    } finally {
      setRefunding(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/dashboard/admin/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to all orders
      </Link>

      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl border border-base-300/70 bg-base-100 p-5 shadow-[0_8px_30px_rgba(22,48,43,0.05)] sm:p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-coral-100/60 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Order #{shortId(order.id)}</p>
            <h1 className="mt-1.5 text-xl font-extrabold leading-snug tracking-tight text-base-content sm:text-2xl">
              {snapshot.title || "Bechedaw order"}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
              <StatusBadge status={order.paymentStatus} label={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
              <span className="inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200/50 px-2.5 py-1 text-[11px] font-bold leading-none text-base-content/60">
                <CalendarDays className="h-3 w-3" /> Placed {formatDateTime(order.createdAt)}
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-brand-900">{formatBDT(order.amount)}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canRefund ? (
              <button
                type="button"
                onClick={openRefund}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-700"
              >
                <RotateCcw className="h-4 w-4" /> Refund order
              </button>
            ) : isRefunded ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2.5 text-xs font-bold text-violet-800">
                <RotateCcw className="h-4 w-4" /> Already refunded
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-base-300 bg-base-200/50 px-3.5 py-2.5 text-xs font-bold text-base-content/55">
                <CircleAlert className="h-4 w-4" /> Refund available once payment is paid
              </span>
            )}
            {buyerId && (
              <Link href={`/dashboard/admin/users/${buyerId}`} className="btn-outline-brand !px-4 !py-2.5 text-xs">
                <UserRound className="h-4 w-4" /> Buyer account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Context banners */}
      {isRefunded && (
        <div className="flex items-start gap-3 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3.5 text-sm leading-relaxed text-violet-900">
          <RotateCcw className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>This order was refunded.</strong>{" "}
            {refundEntry?.note ? `Reason: ${refundEntry.note}. ` : ""}
            {refundEntry?.at ? `Processed ${formatDateTime(refundEntry.at)}. ` : ""}
            Both the buyer and seller were notified.
          </p>
        </div>
      )}
      {order.paymentStatus === "paid" && order.status === "pending" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm leading-relaxed text-amber-900">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Payment is marked paid but the order is still pending.</strong> Check the payment records below — this
            can happen if a callback was retried late. Refunding is still possible.
          </p>
        </div>
      )}
      {order.paymentStatus === "failed" && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm leading-relaxed text-rose-900">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>The latest payment attempt failed.</strong> The buyer can retry payment from their orders page while the
            order remains pending.
          </p>
        </div>
      )}
      {order.paymentStatus === "paid" && !isRefunded && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm leading-relaxed text-emerald-900">
          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Payment verified on the server.</strong> The seller can ship this order and the buyer can confirm delivery
            and leave a review.
          </p>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Left column */}
        <div className="space-y-5">
          {/* Item */}
          <Panel title="Item ordered" icon={Package}>
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="h-28 w-32 shrink-0 overflow-hidden rounded-2xl bg-sand-200">
                <SmartImage src={imageUrl(snapshot.image || order.listing?.images)} alt={snapshot.title || "Order item"} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-base font-extrabold leading-snug text-base-content">{snapshot.title || "Bechedaw item"}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {snapshot.condition && <ConditionBadge condition={snapshot.condition} />}
                  {snapshot.location && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-base-content/55">
                      <MapPin className="h-3 w-3" /> {snapshot.location}
                    </span>
                  )}
                  {snapshot.price !== undefined && snapshot.price !== null && (
                    <span className="text-[11px] font-semibold text-base-content/55">Listed at {formatBDT(snapshot.price)}</span>
                  )}
                </div>
                {order.listing && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <StatusBadge status={order.listing.status} label={titleCase(order.listing.status)} />
                    {order.listing.isDeleted && <StatusBadge status="banned" label="Removed by moderation" />}
                    {liveListing && (
                      <Link href={`/listings/${order.listing.id}`} className="inline-flex items-center gap-1 font-bold text-brand-700 hover:underline">
                        View live listing <ExternalLink className="h-3 w-3" />
                      </Link>
                    )}
                    <Link href={`/dashboard/admin/listings?search=${encodeURIComponent(order.listing.title || "")}`} className="font-bold text-brand-700 hover:underline">
                      Moderate listing
                    </Link>
                  </div>
                )}
                {order.notes && (
                  <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                    <strong>Buyer&apos;s note:</strong> {order.notes}
                  </p>
                )}
              </div>
            </div>
          </Panel>

          {/* People */}
          <div className="grid gap-4 sm:grid-cols-2">
            <ContactCard
              title="Buyer"
              icon={UserRound}
              person={order.buyer}
              href={order.buyer?.id ? `/dashboard/admin/users/${order.buyer.id}` : null}
            />
            <ContactCard
              title="Seller"
              icon={Store}
              person={order.seller}
              href={order.seller?.id ? `/dashboard/admin/users/${order.seller.id}` : null}
              emptyText="Seller details unavailable."
            />
          </div>

          {/* Shipping */}
          <Panel title="Delivery address" icon={MapPin} bodyClassName="!pt-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoRow label="Recipient">{order.shippingAddress?.fullName || "—"}</InfoRow>
              <InfoRow label="Phone">{order.shippingAddress?.phone || "—"}</InfoRow>
              <InfoRow label="Address" className="sm:col-span-2">
                {order.shippingAddress?.address || "—"}
              </InfoRow>
              <InfoRow label="City">{order.shippingAddress?.city || "—"}</InfoRow>
              <InfoRow label="Postcode">{order.shippingAddress?.postcode || "—"}</InfoRow>
            </div>
          </Panel>

          {/* Timeline */}
          <Panel title="Order timeline" description="Every status change recorded on this order, oldest first." icon={CalendarDays}>
            {timeline.length === 0 ? (
              <p className="text-sm text-base-content/50">No status history recorded.</p>
            ) : (
              <ol className="space-y-0">
                {timeline.map((entry, index) => (
                  <li key={`${entry.status}-${entry.at}-${index}`} className="relative flex gap-3 pb-4 last:pb-0">
                    {index < timeline.length - 1 && (
                      <span className="absolute left-[6px] top-3.5 h-[calc(100%-10px)] w-0.5 bg-base-200" aria-hidden="true" />
                    )}
                    <span
                      className={`relative mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-[3px] border-base-100 shadow ${
                        TIMELINE_DOTS[entry.status] || "bg-slate-400"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <p className="text-sm font-extrabold text-base-content">
                          {ORDER_STATUS_LABELS[entry.status] || titleCase(entry.status)}
                          <span className="ml-2 rounded-full bg-base-200 px-2 py-0.5 text-[10px] font-bold text-base-content/60">
                            by {actorLabel(entry.by)}
                          </span>
                        </p>
                        <span className="text-[11px] text-base-content/45">{formatDateTime(entry.at)}</span>
                      </div>
                      {entry.note && <p className="mt-0.5 text-xs leading-relaxed text-base-content/60">{entry.note}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Payment summary */}
          <Panel title="Payment summary" icon={CreditCard} tone="bg-emerald-50 text-emerald-700">
            <div className="space-y-3">
              <InfoRow label="Order amount">
                <span className="text-base font-extrabold text-brand-900">{formatBDT(order.amount)}</span>
              </InfoRow>
              <InfoRow label="Payment status">
                <StatusBadge status={order.paymentStatus} label={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
              </InfoRow>
              <InfoRow label="Order status">
                <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
              </InfoRow>
              <InfoRow label="Order reference">{order.id}</InfoRow>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-base-content/45">
              The amount is always taken from the order stored in the database — never from the client or gateway request.
            </p>
          </Panel>

          {/* Payments */}
          <Panel title="Payment records" description="Every gateway attempt for this order, newest first." icon={ReceiptText}>
            {order.payments?.length ? (
              <ul className="space-y-3">
                {order.payments.map((payment) => {
                  const gateway = payment.gatewayResponse && typeof payment.gatewayResponse === "object" ? payment.gatewayResponse : null;
                  const gatewayKeys = gateway ? Object.keys(gateway) : [];
                  return (
                    <li key={payment.id} className="rounded-2xl border border-base-200 p-3.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-base-content">{formatBDT(payment.amount)}</p>
                          <p className="mt-0.5 break-all text-[11px] text-base-content/50">
                            {titleCase(payment.method || "gateway")} · {payment.transactionId}
                          </p>
                        </div>
                        <StatusBadge
                          status={payment.status}
                          label={PAYMENT_RECORD_LABELS[payment.status] || titleCase(payment.status)}
                        />
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-base-content/50">
                        <span>Created {formatDateTime(payment.createdAt)}</span>
                        {payment.paidAt && <span>Paid {formatDateTime(payment.paidAt)}</span>}
                        {payment.refundedAt && <span className="text-violet-700">Refunded {formatDateTime(payment.refundedAt)}</span>}
                      </div>
                      {gatewayKeys.length > 0 && (
                        <details className="group mt-2.5 rounded-xl bg-base-200/40 px-3 py-2">
                          <summary className="cursor-pointer text-[11px] font-bold text-base-content/65 select-none">
                            Gateway response ({gatewayKeys.length} field{gatewayKeys.length === 1 ? "" : "s"})
                          </summary>
                          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-all text-[10px] leading-relaxed text-base-content/60">
                            {JSON.stringify(gateway, null, 2)}
                          </pre>
                        </details>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-base-300 px-4 py-6 text-center">
                <ReceiptText className="mx-auto h-6 w-6 text-base-content/30" />
                <p className="mt-2 text-xs font-bold text-base-content/55">No payment attempts yet</p>
                <p className="mt-0.5 text-[11px] text-base-content/45">
                  Payment records appear here as soon as the buyer starts checkout.
                </p>
              </div>
            )}
          </Panel>

          {/* Review */}
          <Panel title="Review" icon={Star} tone="bg-amber-50 text-amber-700">
            {order.review ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Avatar src={order.review.reviewer?.profileImage} name={order.review.reviewer?.name || "Buyer"} size="xs" />
                    <span className="text-xs font-extrabold text-base-content">{order.review.reviewer?.name || "Buyer"}</span>
                  </div>
                  <StarRating value={order.review.rating} size={13} showValue />
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-base-content/70">{order.review.comment}</p>
                <p className="mt-2 text-[11px] text-base-content/40">{formatDateTime(order.review.createdAt)}</p>
                <Link href={`/dashboard/admin/reviews?search=${encodeURIComponent(order.review.comment.slice(0, 40))}`} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline">
                  Open in review moderation <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-base-300 px-4 py-6 text-center text-xs text-base-content/50">
                {order.status === "delivered"
                  ? "The buyer hasn't left a review for this order yet."
                  : "Reviews can be left once the order is delivered."}
              </p>
            )}
          </Panel>

          {/* Refund info */}
          <div className="rounded-3xl border border-violet-200/70 bg-violet-50/60 p-5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-800">
              <RotateCcw className="h-4 w-4" /> How refunds work
            </p>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-violet-900/80">
              <li className="flex gap-2">
                <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Paid payment records are marked refunded with a timestamp.
              </li>
              <li className="flex gap-2">
                <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> The order moves to Refunded and the listing returns to the
                marketplace if no other paid order exists for it.
              </li>
              <li className="flex gap-2">
                <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Both buyer and seller receive a notification with your reason.
              </li>
            </ul>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={refundOpen}
        title="Refund this order?"
        description={
          order
            ? `The paid payment${(order.payments || []).filter((payment) => payment.status === "paid").length === 1 ? "" : "s"} for order #${shortId(order.id)} will be marked refunded and ${formatBDT(order.amount)} will be returned to the buyer. This cannot be undone from the dashboard.`
            : ""
        }
        confirmLabel={refunding ? "Refunding…" : "Yes, refund order"}
        cancelLabel="Not now"
        tone="danger"
        loading={refunding}
        onConfirm={submitRefund}
        onCancel={() => {
          if (!refunding) setRefundOpen(false);
        }}
      >
        <label htmlFor="refund-reason" className="field-label">
          Reason for refund <span className="font-normal text-base-content/45">(optional — shown to buyer &amp; seller)</span>
        </label>
        <textarea
          id="refund-reason"
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="e.g. Item was damaged in transit and the seller agreed to a refund."
          className="field-textarea"
        />
        <div className="mt-1 flex justify-between text-[11px] text-base-content/45">
          <span>Defaults to “Refund processed by admin”.</span>
          <span>{reason.length}/500</span>
        </div>
      </ConfirmDialog>
    </div>
  );
}
