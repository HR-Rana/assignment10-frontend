"use client";

import { useState } from "react";
import Link from "next/link";
import { CreditCard, Eye, RefreshCw, Wallet } from "lucide-react";
import Pagination from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { FilterSelect, Panel, SearchInput } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useDebounced, useFetch } from "@/lib/hooks";
import { buildQuery, formatBDT, formatDateTime, titleCase } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const METHOD_OPTIONS = [
  { value: "", label: "All methods" },
  { value: "sslcommerz", label: "SSLCommerz" },
  { value: "mock", label: "Mock gateway (local)" },
];

const STATUS_LABELS = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

export default function AdminTransactionsPage() {
  const { authedApi } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounced(searchInput, 350);
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useFetch(
    () =>
      authedApi(
        `/admin/transactions${buildQuery({
          search: debouncedSearch,
          status,
          method,
          page,
          limit: 10,
        })}`,
      ),
    [debouncedSearch, status, method, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const totals = data?.totals || { totalAmount: 0, paidAmount: 0, refundedAmount: 0 };
  const hasFilters = Boolean(searchInput || status || method);

  const clearFilters = () => {
    setSearchInput("");
    setStatus("");
    setMethod("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin tools"
        title="Transactions"
        description="Every payment attempt recorded by the server — successful, pending, failed and refunded. Totals below reflect the currently filtered set, so you can reconcile gateway records quickly."
        actions={
          <button type="button" onClick={reload} disabled={loading} className="btn-outline-brand !px-4 !py-2.5 text-sm">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      {/* Totals for current filter */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="soft-card flex items-center gap-3.5 p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Wallet className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-extrabold text-base-content sm:text-xl">{formatBDT(totals.totalAmount)}</p>
            <p className="text-[11px] font-semibold text-base-content/50">Total attempted (filtered)</p>
          </div>
        </div>
        <div className="soft-card flex items-center gap-3.5 p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <CreditCard className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-extrabold text-emerald-700 sm:text-xl">{formatBDT(totals.paidAmount)}</p>
            <p className="text-[11px] font-semibold text-base-content/50">Successful payments (filtered)</p>
          </div>
        </div>
        <div className="soft-card flex items-center gap-3.5 p-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
            <RefreshCw className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg font-extrabold text-violet-700 sm:text-xl">{formatBDT(totals.refundedAmount)}</p>
            <p className="text-[11px] font-semibold text-base-content/50">Refunded (filtered)</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Panel bodyClassName="!py-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_170px_200px]">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">Search</label>
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Transaction ID, buyer name / email or item title…"
              label="Search transactions"
            />
          </div>
          <FilterSelect
            label="Status"
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={STATUS_OPTIONS}
          />
          <FilterSelect
            label="Gateway / method"
            value={method}
            onChange={(value) => {
              setMethod(value);
              setPage(1);
            }}
            options={METHOD_OPTIONS}
          />
        </div>
        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-base-200 pt-3 text-xs text-base-content/55">
            <span>Filters are active — totals above reflect only the matching transactions.</span>
            <button type="button" onClick={clearFilters} className="font-bold text-brand-700 underline underline-offset-2">
              Clear all filters
            </button>
          </div>
        )}
      </Panel>

      {/* Content */}
      {loading && !data ? (
        <TableSkeleton rows={6} cols={7} />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load transactions" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title={hasFilters ? "No transactions match these filters" : "No transactions yet"}
          description={
            hasFilters
              ? "Try a different search term, status or gateway — or clear the filters."
              : "Payment attempts will appear here as soon as buyers start checking out."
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
              <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span> transaction
              {(pagination?.total ?? items.length) === 1 ? "" : "s"}
              {status ? ` · ${STATUS_LABELS[status] || status}` : ""}
            </p>
          </div>

          <div className={`table-shell transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
            <table>
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Order</th>
                  <th>Buyer</th>
                  <th>Amount</th>
                  <th>Gateway</th>
                  <th>Status</th>
                  <th>Timeline</th>
                </tr>
              </thead>
              <tbody>
                {items.map((txn) => (
                  <tr key={txn.id}>
                    <td>
                      <p className="max-w-[190px] truncate font-mono text-[11px] font-bold text-base-content" title={txn.transactionId}>
                        {txn.transactionId}
                      </p>
                      <p className="mt-0.5 text-[10px] text-base-content/40">initiated {formatDateTime(txn.createdAt)}</p>
                    </td>
                    <td>
                      {txn.order?.id ? (
                        <Link
                          href={`/dashboard/admin/orders/${txn.order.id}`}
                          className="inline-flex max-w-[190px] items-center gap-1.5 text-xs font-extrabold text-brand-800 hover:underline"
                          title={txn.order.listingTitle || "View order"}
                        >
                          <span className="truncate">{txn.order.listingTitle || "View order"}</span>
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                        </Link>
                      ) : (
                        <span className="text-xs text-base-content/40">Order unavailable</span>
                      )}
                      {txn.order?.status && (
                        <p className="mt-1 text-[11px] text-base-content/45">Order: {titleCase(txn.order.status)}</p>
                      )}
                    </td>
                    <td>
                      <p className="max-w-[140px] truncate text-xs font-extrabold text-base-content">{txn.buyer?.name || "—"}</p>
                      <p className="max-w-[140px] truncate text-[11px] text-base-content/45">{txn.buyer?.email || ""}</p>
                    </td>
                    <td className="whitespace-nowrap text-sm font-extrabold text-brand-900">{formatBDT(txn.amount)}</td>
                    <td>
                      <span className="inline-flex rounded-full border border-base-300 bg-base-200/50 px-2.5 py-1 text-[11px] font-bold text-base-content/65">
                        {txn.method === "sslcommerz" ? "SSLCommerz" : txn.method === "mock" ? "Mock gateway" : titleCase(txn.method || "—")}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={txn.status} label={STATUS_LABELS[txn.status] || titleCase(txn.status)} />
                    </td>
                    <td>
                      <div className="space-y-0.5 text-[11px] text-base-content/55">
                        {txn.paidAt && <p className="text-emerald-700">Paid {formatDateTime(txn.paidAt)}</p>}
                        {txn.refundedAt && <p className="text-violet-700">Refunded {formatDateTime(txn.refundedAt)}</p>}
                        {!txn.paidAt && !txn.refundedAt && <p className="text-base-content/40">No completion recorded</p>}
                      </div>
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
                Showing {items.length} of {pagination.total} transaction{pagination.total === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
