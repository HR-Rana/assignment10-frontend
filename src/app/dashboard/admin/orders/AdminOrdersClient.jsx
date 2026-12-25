"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Eye, Package, RefreshCw, RotateCcw } from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { FilterSelect, Panel, SearchInput } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useDebounced, useFetch } from "@/lib/hooks";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/constants";
import { buildQuery, formatBDT, formatDate, formatDateTime, shortId } from "@/lib/format";

const PAYMENT_FILTERS = [
  { value: "", label: "Any payment status" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export default function AdminOrdersClient() {
  const searchParams = useSearchParams();
  const { authedApi } = useAuth();

  const [searchInput, setSearchInput] = useState(() => searchParams.get("search") || "");
  const debouncedSearch = useDebounced(searchInput, 350);
  const [status, setStatus] = useState(() => {
    const value = searchParams.get("status");
    return ORDER_STATUSES.includes(value) ? value : "";
  });
  const [paymentStatus, setPaymentStatus] = useState(() => {
    const value = searchParams.get("paymentStatus");
    return ["unpaid", "paid", "failed", "refunded"].includes(value) ? value : "";
  });
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useFetch(
    () =>
      authedApi(
        `/admin/orders${buildQuery({
          search: debouncedSearch,
          status,
          paymentStatus,
          dateFrom,
          dateTo,
          page,
          limit: 10,
        })}`,
      ),
    [debouncedSearch, status, paymentStatus, dateFrom, dateTo, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(searchInput || status || paymentStatus || dateFrom || dateTo);
  const invalidRange = Boolean(dateFrom && dateTo && dateFrom > dateTo);

  const clearFilters = () => {
    setSearchInput("");
    setStatus("");
    setPaymentStatus("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin tools"
        title="Orders"
        description="Search every order across buyers and sellers, filter by status, payment state or date range, and open an order to inspect its payments or issue a refund. Refunded orders restore the listing to the marketplace when nobody else has bought it."
        actions={
          <button type="button" onClick={reload} disabled={loading} className="btn-outline-brand !px-4 !py-2.5 text-sm">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      {/* Filters */}
      <Panel bodyClassName="!py-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <div className="xl:col-span-2">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">Search</label>
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Item, buyer or seller name / email…"
              label="Search orders"
            />
          </div>
          <FilterSelect
            label="Order status"
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All statuses" },
              ...ORDER_STATUSES.map((item) => ({ value: item, label: ORDER_STATUS_LABELS[item] || item })),
            ]}
          />
          <FilterSelect
            label="Payment"
            value={paymentStatus}
            onChange={(value) => {
              setPaymentStatus(value);
              setPage(1);
            }}
            options={PAYMENT_FILTERS}
          />
          <div>
            <label htmlFor="orders-date-from" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">
              From
            </label>
            <input
              id="orders-date-from"
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) => {
                setDateFrom(event.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-base-300 bg-base-100 px-3 text-sm font-semibold text-base-content/80 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
            />
          </div>
          <div>
            <label htmlFor="orders-date-to" className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">
              To
            </label>
            <input
              id="orders-date-to"
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) => {
                setDateTo(event.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-xl border border-base-300 bg-base-100 px-3 text-sm font-semibold text-base-content/80 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
            />
          </div>
        </div>
        {(hasFilters || invalidRange) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-base-200 pt-3 text-xs text-base-content/55">
            {invalidRange ? (
              <span className="font-semibold text-rose-700">The “From” date is after the “To” date — pick a valid range.</span>
            ) : (
              <span>Filters are active.</span>
            )}
            <button type="button" onClick={clearFilters} className="font-bold text-brand-700 underline underline-offset-2">
              Clear all filters
            </button>
          </div>
        )}
      </Panel>

      {/* Content */}
      {loading && !data ? (
        <TableSkeleton rows={6} cols={6} />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load orders" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Package}
          title={hasFilters ? "No orders match these filters" : "No orders yet"}
          description={
            hasFilters
              ? "Try a different search term, status, payment state or date range."
              : "When buyers check out, their orders will appear here for monitoring and refunds."
          }
          action={
            hasFilters ? (
              <button type="button" onClick={clearFilters} className="btn-brand !px-5 !py-2.5">
                Clear filters
              </button>
            ) : null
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
              <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span> order
              {(pagination?.total ?? items.length) === 1 ? "" : "s"}
              {status ? ` · ${ORDER_STATUS_LABELS[status]}` : ""}
            </p>
          </div>

          <div className={`table-shell transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Buyer</th>
                  <th>Seller</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <p className="max-w-[200px] truncate text-sm font-extrabold text-base-content">
                        {order.listingSnapshot?.title || "Bechedaw order"}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-base-content/45">#{shortId(order.id)}</p>
                    </td>
                    <td>
                      <p className="max-w-[150px] truncate text-xs font-extrabold text-base-content">{order.buyer?.name || "—"}</p>
                      <p className="max-w-[150px] truncate text-[11px] text-base-content/45">{order.buyer?.email || ""}</p>
                    </td>
                    <td>
                      <p className="max-w-[150px] truncate text-xs font-extrabold text-base-content">
                        {order.seller?.businessName || order.seller?.name || "—"}
                      </p>
                      <p className="max-w-[150px] truncate text-[11px] text-base-content/45">{order.seller?.email || ""}</p>
                    </td>
                    <td className="whitespace-nowrap text-sm font-extrabold text-brand-900">{formatBDT(order.amount)}</td>
                    <td>
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
                        <StatusBadge status={order.paymentStatus} label={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-xs text-base-content/55" title={formatDateTime(order.createdAt)}>
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/dashboard/admin/orders/${order.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-base-300 bg-base-100 px-2.5 text-[11px] font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800"
                      >
                        <Eye className="h-3.5 w-3.5" /> Details <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
                Showing {items.length} of {pagination.total} order{pagination.total === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-base-200 bg-base-100 px-4 py-3 text-xs leading-relaxed text-base-content/55">
        <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
        <span>
          Only orders with a <strong className="text-base-content">paid</strong> payment can be refunded. The full
          payment history, gateway response and timeline for each order are available on its detail page.
        </span>
      </div>
    </div>
  );
}
