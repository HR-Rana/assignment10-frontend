"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  CreditCard,
  Package,
  ShoppingBag,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import Pagination from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { FilterSelect, Panel, PillTabs } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { useCheckout } from "@/lib/useCheckout";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/constants";
import { buildQuery, formatBDT, formatDate, imageUrl, shortId } from "@/lib/format";

const PAYMENT_FILTERS = [
  { value: "", label: "Any payment status" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export default function MyOrdersPage() {
  const { user, authedApi } = useAuth();
  const { pay, payingOrderId } = useCheckout();

  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useFetch(
    () => authedApi(`/orders/mine${buildQuery({ status, paymentStatus, page, limit: 8 })}`),
    [status, paymentStatus, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const activeFilters = Boolean(status || paymentStatus);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">My Bechedaw</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">My Orders</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-base-content/60">
            Track every purchase from checkout to delivery. Pay for pending orders, confirm receipt when your parcel
            arrives and leave a review once it&apos;s delivered.
          </p>
        </div>
        <Link href="/listings" className="btn-coral shrink-0 !px-5 !py-2.5">
          <ShoppingBag className="h-4 w-4" /> Browse listings
        </Link>
      </div>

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
              { value: "", label: "All orders" },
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
            {activeFilters && (
              <button
                type="button"
                onClick={() => {
                  setStatus("");
                  setPaymentStatus("");
                  setPage(1);
                }}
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
        <ErrorState error={error} onRetry={reload} title="We couldn't load your orders" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Package}
          title={activeFilters ? "No orders match these filters" : "You haven't placed any orders yet"}
          description={
            activeFilters
              ? "Try clearing the filters to see all of your purchases again."
              : "When you buy something on Bechedaw it will appear here with live payment and delivery tracking."
          }
          action={
            activeFilters ? (
              <button
                type="button"
                onClick={() => {
                  setStatus("");
                  setPaymentStatus("");
                  setPage(1);
                }}
                className="btn-brand !px-5 !py-2.5"
              >
                Clear filters
              </button>
            ) : (
              <Link href="/listings" className="btn-brand !px-5 !py-2.5">
                Explore listings <ArrowRight className="h-4 w-4" />
              </Link>
            )
          }
        />
      ) : (
        <>
          {error && (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
              {error.message} <button type="button" onClick={reload} className="underline">Retry</button>
            </p>
          )}

          <div className={`space-y-3 transition-opacity ${loading ? "pointer-events-none opacity-55" : ""}`}>
            {items.map((order) => {
              const snapshot = order.listingSnapshot || {};
              const sellerName = order.seller?.businessName || order.seller?.name || "Bechedaw seller";
              const canPay = order.status === "pending" && order.paymentStatus === "unpaid";
              const canReview = order.status === "delivered" && order.paymentStatus === "paid" && !order.hasReview;
              const paying = payingOrderId === order.id;

              return (
                <article
                  key={order.id}
                  className="rounded-3xl border border-base-300/70 bg-base-100 p-4 shadow-[0_8px_30px_rgba(22,48,43,0.04)] transition hover:border-brand-600/25 hover:shadow-[0_12px_36px_rgba(22,48,43,0.07)] sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    {/* Item */}
                    <Link
                      href={`/dashboard/user/orders/${order.id}`}
                      className="group flex min-w-0 flex-1 items-center gap-3.5"
                    >
                      <span className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sand-200 sm:h-[72px] sm:w-[72px]">
                        <SmartImage
                          src={imageUrl(snapshot.image)}
                          alt={snapshot.title || "Ordered item"}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold text-base-content group-hover:text-brand-800 sm:text-[15px]">
                          {snapshot.title || "Bechedaw order"}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-base-content/55">Sold by {sellerName}</span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-base-content/45">
                          <span className="font-bold text-base-content/60">#{shortId(order.id)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDate(order.createdAt)}</span>
                          {snapshot.location && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{snapshot.location}</span>
                            </>
                          )}
                        </span>
                        <span className="mt-2 flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
                          <StatusBadge
                            status={order.paymentStatus}
                            label={PAYMENT_STATUS_LABELS[order.paymentStatus]}
                          />
                          {order.hasReview && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold leading-none text-amber-800">
                              <Star className="h-3 w-3 fill-current" /> Reviewed
                            </span>
                          )}
                        </span>
                      </span>
                    </Link>

                    {/* Amount */}
                    <div className="flex shrink-0 items-center justify-between gap-4 border-t border-base-200 pt-3 lg:w-44 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                      <div className="lg:text-right">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/40">Total</p>
                        <p className="text-lg font-extrabold tracking-tight text-brand-900">{formatBDT(order.amount)}</p>
                      </div>
                      <Link
                        href={`/dashboard/user/orders/${order.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 transition hover:text-brand-900 lg:hidden"
                      >
                        Details <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2 lg:w-40 lg:flex-col lg:items-stretch">
                      {canPay && (
                        <button
                          type="button"
                          onClick={() => pay(order.id)}
                          disabled={paying}
                          className="btn-coral !px-4 !py-2.5 text-xs"
                        >
                          {paying ? (
                            <>
                              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                              Opening…
                            </>
                          ) : (
                            <>
                              <CreditCard className="h-4 w-4" /> Pay now
                            </>
                          )}
                        </button>
                      )}
                      {canReview && (
                        <Link href={`/dashboard/user/orders/${order.id}#review`} className="btn-brand !px-4 !py-2.5 text-xs">
                          <Star className="h-3.5 w-3.5" /> Leave review
                        </Link>
                      )}
                      {order.status === "shipped" && (
                        <Link
                          href={`/dashboard/user/orders/${order.id}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-800 transition hover:bg-indigo-100"
                        >
                          <Truck className="h-3.5 w-3.5" /> Confirm receipt
                        </Link>
                      )}
                      {order.status === "cancelled" && (
                        <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-200/50 px-4 py-2.5 text-xs font-bold text-base-content/50">
                          <XCircle className="h-3.5 w-3.5" /> Cancelled
                        </span>
                      )}
                      <Link
                        href={`/dashboard/user/orders/${order.id}`}
                        className="hidden items-center justify-center gap-1 rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-xs font-bold text-base-content/75 transition hover:border-brand-600/40 hover:text-brand-800 lg:inline-flex"
                      >
                        View details <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {pagination && pagination.total > 0 && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onChange={(next) => {
                  setPage(next);
                  if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
              <p className="text-[11px] text-base-content/45">
                Showing {items.length} of {pagination.total} order{pagination.total === 1 ? "" : "s"}
                {user?.name ? ` for ${user.name}` : ""}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
