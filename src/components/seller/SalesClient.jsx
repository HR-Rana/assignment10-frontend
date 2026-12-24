"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  ChevronRight,
  CircleAlert,
  Eye,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Truck,
  Wallet,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import SmartImage from "@/components/ui/SmartImage";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import { Skeleton, TableSkeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { FilterSelect, Panel, PillTabs } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/constants";
import {
  buildQuery,
  formatBDT,
  formatDateTime,
  imageUrl,
  shortId,
  timeAgo,
  titleCase,
} from "@/lib/format";

const PAYMENT_FILTERS = [
  { value: "", label: "Any payment status" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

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

function SaleDetailModal({ orderId, onClose }) {
  const { authedApi } = useAuth();
  const { data, loading, error, reload } = useFetch(
    () => authedApi(`/orders/${orderId}`),
    [orderId],
    { enabled: Boolean(orderId) },
  );
  const order = data?.order || null;

  return (
    <Modal
      open={Boolean(orderId)}
      onClose={onClose}
      size="lg"
      title={orderId ? `Sale #${shortId(orderId)}` : "Sale details"}
      description="Full record of this sale — only you, the buyer and admins can see it."
      footer={
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-sm font-bold text-base-content/75 transition hover:bg-base-200"
        >
          Close
        </button>
      }
    >
      {loading && !data ? (
        <div className="space-y-4" aria-busy="true">
          <div className="flex gap-3">
            <Skeleton className="h-20 w-24 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-6 w-40 rounded-full" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="Couldn't load this sale" />
      ) : order ? (
        <div className="space-y-4">
          {/* Item */}
          <div className="flex flex-col gap-3 rounded-2xl border border-base-200 bg-base-200/25 p-3.5 sm:flex-row sm:items-center">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-sand-200">
              <SmartImage
                src={imageUrl(order.listingSnapshot?.image)}
                alt={order.listingSnapshot?.title || "Sold item"}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-base-content">{order.listingSnapshot?.title || "Bechedaw item"}</p>
              <p className="mt-0.5 text-[11px] text-base-content/50">
                Order #{shortId(order.id)} · Placed {formatDateTime(order.createdAt)}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
                <StatusBadge status={order.paymentStatus} label={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
              </div>
            </div>
            <p className="shrink-0 text-lg font-extrabold text-brand-900">{formatBDT(order.amount)}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Buyer */}
            <div className="rounded-2xl border border-base-200 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">Buyer</p>
              {order.buyer ? (
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={order.buyer.profileImage} name={order.buyer.name} size="sm" />
                    <p className="truncate text-sm font-extrabold text-base-content">{order.buyer.name}</p>
                  </div>
                  {order.buyer.phone && (
                    <a href={`tel:${order.buyer.phone}`} className="flex items-center gap-2 text-xs font-semibold text-base-content/70 hover:text-brand-800">
                      <Phone className="h-3.5 w-3.5 text-brand-700" /> {order.buyer.phone}
                    </a>
                  )}
                  {order.buyer.email && (
                    <a href={`mailto:${order.buyer.email}`} className="flex items-center gap-2 break-all text-xs font-semibold text-base-content/70 hover:text-brand-800">
                      <Wallet className="h-3.5 w-3.5 shrink-0 text-brand-700" /> {order.buyer.email}
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-base-content/45">Buyer details unavailable.</p>
              )}
            </div>

            {/* Shipping */}
            <div className="rounded-2xl border border-base-200 p-3.5">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-base-content/45">
                <MapPin className="h-3.5 w-3.5" /> Deliver to
              </p>
              <div className="mt-2 space-y-1 text-xs leading-relaxed text-base-content/75">
                <p className="font-extrabold text-base-content">{order.shippingAddress?.fullName}</p>
                <p>{order.shippingAddress?.address}</p>
                <p>
                  {[order.shippingAddress?.city, order.shippingAddress?.postcode].filter(Boolean).join(" · ")}
                </p>
                <p className="font-semibold">{order.shippingAddress?.phone}</p>
              </div>
            </div>
          </div>

          {order.notes && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <span className="font-extrabold">Buyer&apos;s note:</span> {order.notes}
            </div>
          )}

          {/* Timeline */}
          <div className="rounded-2xl border border-base-200 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">Status history</p>
            <ol className="mt-3 space-y-0">
              {[...(order.statusHistory || [])]
                .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
                .map((entry, index, list) => (
                  <li key={`${entry.status}-${entry.at}-${index}`} className="relative flex gap-3 pb-3.5 last:pb-0">
                    {index < list.length - 1 && (
                      <span className="absolute left-[6px] top-3.5 h-[calc(100%-10px)] w-0.5 bg-base-200" aria-hidden="true" />
                    )}
                    <span
                      className={`relative mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-[3px] border-base-100 shadow ${TIMELINE_DOTS[entry.status] || "bg-slate-400"}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <p className="text-xs font-extrabold text-base-content">
                          {ORDER_STATUS_LABELS[entry.status] || titleCase(entry.status)}
                        </p>
                        <span className="text-[10px] text-base-content/45">{formatDateTime(entry.at)}</span>
                      </div>
                      {entry.note && <p className="mt-0.5 text-[11px] leading-relaxed text-base-content/55">{entry.note}</p>}
                    </div>
                  </li>
                ))}
            </ol>
          </div>

          {/* Payments */}
          <div className="rounded-2xl border border-base-200 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">Payments</p>
            {order.payments?.length ? (
              <ul className="mt-2.5 space-y-2">
                {order.payments.map((payment) => (
                  <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-base-200/40 px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-extrabold text-base-content">{formatBDT(payment.amount)}</p>
                      <p className="break-all text-[10px] text-base-content/50">
                        {titleCase(payment.method || "gateway")} · {payment.transactionId}
                      </p>
                    </div>
                    <StatusBadge
                      status={payment.status}
                      label={PAYMENT_RECORD_LABELS[payment.status] || titleCase(payment.status)}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-base-content/45">No payment records for this order.</p>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

export default function SalesClient() {
  const { authedApi } = useAuth();

  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);

  const [detailOrderId, setDetailOrderId] = useState(null);
  const [actionTarget, setActionTarget] = useState(null);
  const [actionKind, setActionKind] = useState("shipped");
  const [note, setNote] = useState("");
  const [updating, setUpdating] = useState(false);

  const { data, loading, error, reload } = useFetch(
    () => authedApi(`/seller/orders${buildQuery({ status, paymentStatus, page, limit: 8 })}`),
    [status, paymentStatus, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(status || paymentStatus);

  const clearFilters = () => {
    setStatus("");
    setPaymentStatus("");
    setPage(1);
  };

  const openAction = (order, kind) => {
    setActionTarget(order);
    setActionKind(kind);
    setNote("");
  };

  const closeAction = () => {
    if (updating) return;
    setActionTarget(null);
    setNote("");
  };

  const confirmAction = async () => {
    if (!actionTarget) return;
    setUpdating(true);
    try {
      const res = await authedApi(`/seller/orders/${actionTarget.id}/status`, {
        method: "PATCH",
        body: { status: actionKind, note: note.trim() },
      });
      toast.success(res.message || "Order updated.");
      if (detailOrderId === actionTarget.id) setDetailOrderId(null);
      setActionTarget(null);
      setNote("");
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not update this order.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller workspace"
        title="Sales & Orders"
        description="Only paid orders can be shipped. Mark an order as shipped once it's on the way — the buyer is notified instantly and can confirm delivery when it arrives."
        actions={
          <Link href="/dashboard/seller/listings" className="btn-outline-brand !px-4 !py-2.5 text-sm">
            My listings <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {/* Filters */}
      <Panel bodyClassName="!py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <PillTabs
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All sales" },
              ...ORDER_STATUSES.map((item) => ({ value: item, label: ORDER_STATUS_LABELS[item] || item })),
            ]}
          />
          <div className="flex items-end gap-2">
            <FilterSelect
              label="Payment"
              value={paymentStatus}
              onChange={(value) => {
                setPaymentStatus(value);
                setPage(1);
              }}
              options={PAYMENT_FILTERS}
              className="w-full sm:w-52"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="h-10 shrink-0 rounded-xl border border-base-300 px-3.5 text-xs font-bold text-base-content/65 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </Panel>

      {/* Content */}
      {loading && !data ? (
        <TableSkeleton rows={5} cols={4} />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load your sales" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Truck}
          title={hasFilters ? "No sales match these filters" : "No sales yet"}
          description={
            hasFilters
              ? "Try clearing the filters to see all of your orders again."
              : "When a buyer pays for one of your listings, their order shows up here so you can ship it and keep the buyer updated."
          }
          action={
            hasFilters ? (
              <button type="button" onClick={clearFilters} className="btn-brand !px-5 !py-2.5">
                Clear filters
              </button>
            ) : (
              <Link href="/dashboard/seller/listings/new" className="btn-coral !px-5 !py-2.5">
                <Package className="h-4 w-4" /> Add a listing
              </Link>
            )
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

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-base-content/60">
              <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span> sale
              {(pagination?.total ?? items.length) === 1 ? "" : "s"}
              {status ? ` · ${ORDER_STATUS_LABELS[status]}` : ""}
            </p>
            <button
              type="button"
              onClick={reload}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-base-300 bg-base-100 px-3.5 py-1.5 text-xs font-bold text-base-content/65 transition hover:border-brand-600/40 hover:text-brand-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>

          <div className={`space-y-3 transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
            {items.map((order) => {
              const snapshot = order.listingSnapshot || {};
              const buyer = order.buyer;
              const buyerName = buyer?.businessName || buyer?.name || "Bechedaw buyer";
              const paid = order.paymentStatus === "paid";
              const canShip = paid && order.status === "confirmed";
              const canDeliver = paid && (order.status === "confirmed" || order.status === "shipped");

              return (
                <article
                  key={order.id}
                  className="rounded-3xl border border-base-300/70 bg-base-100 p-4 shadow-[0_8px_30px_rgba(22,48,43,0.04)] transition hover:border-brand-600/25 hover:shadow-[0_12px_36px_rgba(22,48,43,0.07)] sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    {/* Buyer + item */}
                    <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row">
                      <span className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand-200">
                        <SmartImage
                          src={imageUrl(snapshot.image)}
                          alt={snapshot.title || "Sold item"}
                          className="h-full w-full object-cover"
                        />
                      </span>

                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-sm font-extrabold text-base-content sm:text-base">
                          {snapshot.title || "Bechedaw item"}
                        </h2>
                        <div className="mt-1.5 flex items-center gap-2">
                          <Avatar src={buyer?.profileImage} name={buyer?.name || buyerName} size="xs" />
                          <span className="truncate text-xs font-semibold text-base-content/65">{buyerName}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-base-content/45">
                          <span className="font-bold text-base-content/60">#{shortId(order.id)}</span>
                          <span aria-hidden="true">·</span>
                          <span title={formatDateTime(order.createdAt)}>{timeAgo(order.createdAt)}</span>
                          {order.shippingAddress?.city && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {order.shippingAddress.city}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
                          <StatusBadge status={order.paymentStatus} label={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
                        </div>

                        {canShip && (
                          <p className="mt-2.5 inline-flex items-start gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-semibold leading-relaxed text-sky-900">
                            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Payment received — pack the item and
                            mark it as shipped once dispatched.
                          </p>
                        )}
                        {paid && order.status === "shipped" && (
                          <p className="mt-2.5 inline-flex items-start gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-semibold leading-relaxed text-indigo-900">
                            <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> On the way — the buyer will confirm receipt
                            after delivery.
                          </p>
                        )}
                        {paid && order.status === "delivered" && (
                          <p className="mt-2.5 inline-flex items-start gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold leading-relaxed text-emerald-900">
                            <Package className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Delivered — this sale is complete.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Amount + actions */}
                    <div className="flex shrink-0 flex-col gap-2.5 border-t border-base-200 pt-3 lg:w-48 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                      <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-end lg:gap-0.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/40">Order total</span>
                        <span className="text-lg font-extrabold tracking-tight text-brand-900">{formatBDT(order.amount)}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 lg:flex-col">
                        {canShip && (
                          <button
                            type="button"
                            onClick={() => openAction(order, "shipped")}
                            className="btn-brand flex-1 !px-4 !py-2.5 text-xs lg:w-full"
                          >
                            <Truck className="h-3.5 w-3.5" /> Mark as shipped
                          </button>
                        )}
                        {canDeliver && (
                          <button
                            type="button"
                            onClick={() => openAction(order, "delivered")}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 lg:w-full"
                          >
                            <Package className="h-3.5 w-3.5" /> Mark as delivered
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDetailOrderId(order.id)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-xs font-bold text-base-content/75 transition hover:border-brand-600/40 hover:text-brand-800 lg:w-full"
                        >
                          <Eye className="h-3.5 w-3.5" /> Details <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {pagination && pagination.total > 0 && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={(next) => {
                  setPage(next);
                  if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
              <p className="text-[11px] text-base-content/45">
                Showing {items.length} of {pagination.total} sale{pagination.total === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </>
      )}

      <SaleDetailModal orderId={detailOrderId} onClose={() => setDetailOrderId(null)} />

      <ConfirmDialog
        open={Boolean(actionTarget)}
        title={actionKind === "shipped" ? "Mark this order as shipped?" : "Mark this order as delivered?"}
        description={
          actionKind === "shipped"
            ? "The buyer will be notified that their item is on the way and can then confirm delivery when it arrives."
            : actionTarget?.status === "confirmed"
              ? "This marks the order as delivered straight from confirmed — only do this if the buyer has already received the item. The buyer will be asked to confirm receipt and can leave a review."
              : "This tells the buyer their item was delivered. They'll be able to confirm receipt and leave a review."
        }
        confirmLabel={updating ? "Updating…" : actionKind === "shipped" ? "Yes, mark shipped" : "Yes, mark delivered"}
        cancelLabel="Not yet"
        tone="brand"
        loading={updating}
        onConfirm={confirmAction}
        onCancel={closeAction}
      >
        <label htmlFor="sale-status-note" className="field-label">
          Note for the buyer <span className="font-normal text-base-content/45">(optional)</span>
        </label>
        <textarea
          id="sale-status-note"
          rows={3}
          maxLength={300}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={
            actionKind === "shipped"
              ? "e.g. Sent via Sundarban courier, tracking #12345 — should arrive in 2 days."
              : "e.g. Handed over at Dhanmondi pickup point."
          }
          className="field-textarea"
        />
        <div className="mt-1 flex justify-between text-[11px] text-base-content/45">
          <span>Shown in the order timeline.</span>
          <span>{note.length}/300</span>
        </div>
      </ConfirmDialog>
    </div>
  );
}
