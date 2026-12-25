"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  BadgeCheck,
  CircleCheck,
  CircleX,
  Clock,
  Eye,
  Hourglass,
  RefreshCw,
  Store,
  Tag,
  UserRound,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Pagination from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { RoleBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { Panel, PillTabs, SearchInput } from "@/components/dashboard/ui";
import DocView from "@/components/admin/DocView";
import ApplicationDecisionDialog from "@/components/admin/ApplicationDecisionDialog";
import { useAuth } from "@/components/providers/AuthProvider";
import { useDebounced, useFetch } from "@/lib/hooks";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { buildQuery, formatBDT, formatDate, formatDateTime, formatNumber } from "@/lib/format";

const STATUS_TABS = [
  { value: "", label: "All sellers" },
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_PILL = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
};

function SellerCardSkeleton() {
  return (
    <div className="soft-card space-y-4 p-5" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-11 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40 max-w-full" />
          <Skeleton className="h-3 w-52 max-w-full" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="grid grid-cols-4 gap-2">
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-14 rounded-xl" />
      </div>
      <Skeleton className="h-28 rounded-2xl" />
    </div>
  );
}

export default function AdminSellersClient() {
  const searchParams = useSearchParams();
  const { authedApi } = useAuth();

  const [status, setStatus] = useState(() => {
    const value = searchParams.get("status");
    return ["pending", "approved", "rejected"].includes(value) ? value : "";
  });
  const [searchInput, setSearchInput] = useState(() => searchParams.get("search") || "");
  const debouncedSearch = useDebounced(searchInput, 350);
  const [page, setPage] = useState(1);

  const [decision, setDecision] = useState(null); // { decision: "approved" | "rejected", item }
  const [working, setWorking] = useState(false);

  const { data, loading, error, reload } = useFetch(
    () => authedApi(`/admin/sellers${buildQuery({ status, search: debouncedSearch, page, limit: 8 })}`),
    [status, debouncedSearch, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(status || searchInput);

  const clearFilters = () => {
    setStatus("");
    setSearchInput("");
    setPage(1);
  };

  const submitDecision = async (reason) => {
    if (!decision?.item?.application) return;
    setWorking(true);
    try {
      const { decision: nextStatus, item } = decision;
      const res = await authedApi(`/admin/seller-applications/${item.application.id}`, {
        method: "PATCH",
        body: { status: nextStatus, rejectionReason: nextStatus === "rejected" ? reason : "" },
      });
      toast.success(res?.message || "Seller application updated.");
      setDecision(null);
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not review this application.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin tools"
        title="Sellers & Applications"
        description="Approve or reject seller applications after checking the business details and verification document. Approved sellers unlock listing tools instantly; rejected applicants stay buyers and can re-apply."
        actions={
          <button type="button" onClick={reload} disabled={loading} className="btn-outline-brand !px-4 !py-2.5 text-sm">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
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
            options={STATUS_TABS}
          />
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-end lg:w-auto">
            <div className="w-full sm:w-72">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">
                Search
              </label>
              <SearchInput
                value={searchInput}
                onChange={(value) => {
                  setSearchInput(value);
                  setPage(1);
                }}
                placeholder="Name, email, phone or shop…"
                label="Search sellers"
              />
            </div>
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
        <div className="grid gap-5 lg:grid-cols-2">
          <SellerCardSkeleton />
          <SellerCardSkeleton />
          <SellerCardSkeleton />
          <SellerCardSkeleton />
        </div>
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load sellers" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Store}
          title={hasFilters ? "No sellers match these filters" : "No sellers yet"}
          description={
            hasFilters
              ? "Try a different status or search term, or clear the filters to see every seller."
              : "Seller accounts and applications will appear here as buyers apply to sell on Bechedaw."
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
              <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span> seller
              {(pagination?.total ?? items.length) === 1 ? "" : "s"}
              {status ? ` · ${APPLICATION_STATUS_LABELS[status] || status}` : ""}
            </p>
            <p className="text-xs text-base-content/45">
              {status === "pending" ? "Oldest pending applications should be reviewed first." : "Newest accounts first."}
            </p>
          </div>

          <div className={`grid gap-5 lg:grid-cols-2 ${loading ? "pointer-events-none opacity-60" : ""}`}>
            {items.map((item) => {
              const application = item.application;
              const effectiveStatus = item.sellerStatus || application?.status || (item.role === "seller" ? "pending" : null);
              const isPendingApplication = application?.status === "pending" && !item.isBanned;
              const sellerLabel = item.businessName || application?.businessName || item.name;

              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-3xl border border-base-300/70 bg-base-100 p-5 shadow-[0_8px_30px_rgba(22,48,43,0.04)] transition hover:border-brand-600/25 hover:shadow-[0_12px_36px_rgba(22,48,43,0.07)]"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar src={item.profileImage} name={item.name} size="md" />
                      <div className="min-w-0">
                        <Link
                          href={`/dashboard/admin/users/${item.id}`}
                          className="block truncate text-sm font-extrabold text-base-content hover:text-brand-800 hover:underline sm:text-base"
                        >
                          {item.name}
                        </Link>
                        <p className="truncate text-xs text-base-content/50">{item.email}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <RoleBadge role={item.role} sellerStatus={item.sellerStatus} />
                          {item.isBanned && <StatusBadge status="banned" label="Banned" />}
                        </div>
                      </div>
                    </div>
                    {effectiveStatus && (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none ${
                          STATUS_PILL[effectiveStatus] || STATUS_PILL.pending
                        }`}
                      >
                        {effectiveStatus === "pending" && <Hourglass className="h-3 w-3" />}
                        {effectiveStatus === "approved" && <BadgeCheck className="h-3 w-3" />}
                        {effectiveStatus === "rejected" && <CircleX className="h-3 w-3" />}
                        {APPLICATION_STATUS_LABELS[effectiveStatus] || effectiveStatus}
                      </span>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div className="rounded-2xl bg-brand-50 px-3 py-2.5">
                      <p className="text-base font-extrabold text-brand-900">{formatNumber(item.activeListingsCount)}</p>
                      <p className="text-[10px] font-semibold text-brand-800/70">Live listings</p>
                    </div>
                    <div className="rounded-2xl bg-sand-100 px-3 py-2.5">
                      <p className="text-base font-extrabold text-base-content">{formatNumber(item.soldListingsCount)}</p>
                      <p className="text-[10px] font-semibold text-base-content/55">Sold listings</p>
                    </div>
                    <div className="rounded-2xl bg-sky-50 px-3 py-2.5">
                      <p className="text-base font-extrabold text-sky-800">{formatNumber(item.salesCount)}</p>
                      <p className="text-[10px] font-semibold text-sky-800/70">Paid sales</p>
                    </div>
                    <div className="rounded-2xl bg-emerald-50 px-3 py-2.5">
                      <p className="truncate text-base font-extrabold text-emerald-800">{formatBDT(item.revenue, { compact: true })}</p>
                      <p className="text-[10px] font-semibold text-emerald-800/70">Revenue</p>
                    </div>
                  </div>

                  {/* Application details */}
                  <div className="mt-4 flex-1 rounded-2xl border border-base-200 bg-base-200/20 p-4">
                    {application ? (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="flex items-center gap-1.5 text-sm font-extrabold text-base-content">
                            <Store className="h-4 w-4 text-coral-500" /> {application.businessName}
                          </p>
                          <span className="text-[11px] text-base-content/45" title={formatDateTime(application.createdAt)}>
                            Applied {formatDate(application.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-base-content/65">
                          {application.businessDescription}
                        </p>

                        <div className="mt-3 flex flex-col gap-3 border-t border-base-200 pt-3 sm:flex-row sm:items-start">
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/45">
                              Verification document
                            </p>
                            <div className="mt-1.5">
                              <DocView doc={application.nidOrDocument} size="sm" />
                            </div>
                          </div>
                          <div className="shrink-0 text-[11px] leading-relaxed text-base-content/50 sm:text-right">
                            <p>Account joined {formatDate(item.createdAt)}</p>
                            <p>{formatNumber(item.salesCount)} sale{item.salesCount === 1 ? "" : "s"} total</p>
                          </div>
                        </div>

                        {application.status === "rejected" && (
                          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] leading-relaxed text-rose-800">
                            <strong>Rejected:</strong> {application.rejectionReason || "No reason recorded."}
                            {application.reviewedAt ? ` · ${formatDate(application.reviewedAt)}` : ""}
                          </p>
                        )}
                        {application.status === "approved" && (
                          <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
                            <CircleCheck className="h-3.5 w-3.5" /> Approved
                            {application.reviewedAt ? ` on ${formatDate(application.reviewedAt)}` : ""}
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="flex items-start gap-2.5 text-xs leading-relaxed text-base-content/60">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <p>
                          {item.role === "seller"
                            ? "This seller account was created at sign-up but no application or document has been submitted yet."
                            : "No seller application is attached to this account."}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-base-200 pt-4">
                    {isPendingApplication && (
                      <>
                        <button
                          type="button"
                          onClick={() => setDecision({ decision: "approved", item })}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 sm:flex-none"
                        >
                          <CircleCheck className="h-4 w-4" /> Approve seller
                        </button>
                        <button
                          type="button"
                          onClick={() => setDecision({ decision: "rejected", item })}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 sm:flex-none"
                        >
                          <CircleX className="h-4 w-4" /> Reject
                        </button>
                      </>
                    )}
                    {application?.status === "pending" && item.isBanned && (
                      <span className="text-[11px] font-semibold text-rose-700">
                        Unban this account before reviewing the application.
                      </span>
                    )}
                    <Link
                      href={`/dashboard/admin/users/${item.id}`}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-3.5 py-2.5 text-xs font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800"
                    >
                      <Eye className="h-3.5 w-3.5" /> Account <UserRound className="hidden" />
                    </Link>
                    {item.activeListingsCount > 0 && (
                      <Link
                        href={`/dashboard/admin/listings?sellerId=${item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-3.5 py-2.5 text-xs font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800"
                      >
                        <Tag className="h-3.5 w-3.5" /> Listings
                      </Link>
                    )}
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
                Showing {items.length} of {pagination.total} seller{pagination.total === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </>
      )}

      <ApplicationDecisionDialog
        open={Boolean(decision)}
        decision={decision?.decision || null}
        application={decision?.item?.application || null}
        applicantName={decision?.item?.name || ""}
        loading={working}
        onCancel={() => {
          if (!working) setDecision(null);
        }}
        onConfirm={submitDecision}
      />
    </div>
  );
}
