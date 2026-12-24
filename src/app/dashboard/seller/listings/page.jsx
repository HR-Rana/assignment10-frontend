"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  CircleAlert,
  CirclePlus,
  Eye,
  ExternalLink,
  Pencil,
  RefreshCw,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import { ConditionBadge, StatusBadge } from "@/components/ui/StatusBadge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Pagination from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { FilterSelect, Panel, SearchInput } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useDebounced, useFetch } from "@/lib/hooks";
import { LISTING_STATUS_LABELS, SORT_OPTIONS } from "@/lib/constants";
import { buildQuery, formatBDT, formatDate, formatNumber, imageUrl, timeAgo } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: LISTING_STATUS_LABELS.pending },
  { value: "approved", label: LISTING_STATUS_LABELS.approved },
  { value: "rejected", label: LISTING_STATUS_LABELS.rejected },
  { value: "sold", label: LISTING_STATUS_LABELS.sold },
];

const STATUS_NOTES = {
  pending: "Waiting for admin approval. It will appear on the marketplace once approved.",
  rejected: "An admin asked for changes. Edit the listing and re-submit it for review.",
};

export default function SellerListingsPage() {
  const { authedApi } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounced(searchInput, 350);
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, error, reload } = useFetch(
    () =>
      authedApi(
        `/seller/listings${buildQuery({ search: debouncedSearch, status, sort, page, limit: 8 })}`,
      ),
    [debouncedSearch, status, sort, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(searchInput || status || sort !== "newest");

  const clearFilters = () => {
    setSearchInput("");
    setStatus("");
    setSort("newest");
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authedApi(`/seller/listings/${deleteTarget.id}`, { method: "DELETE" });
      toast.success(res.message || "Listing deleted.");
      setDeleteTarget(null);
      // Step back a page if the last item on the current page was removed.
      if (items.length === 1 && page > 1) setPage((value) => value - 1);
      else reload();
    } catch (err) {
      toast.error(err?.message || "Could not delete this listing.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller workspace"
        title="My Listings"
        description="Create, edit and manage everything you sell. New listings and edits are reviewed by an admin before going live."
        actions={
          <Link href="/dashboard/seller/listings/new" className="btn-coral !px-5 !py-2.5">
            <CirclePlus className="h-4 w-4" /> Add listing
          </Link>
        }
      />

      {/* Filters */}
      <Panel bodyClassName="!py-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_200px_auto] lg:items-end">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">
              Search
            </label>
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Search by title, description or location…"
              label="Search your listings"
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
            label="Sort by"
            value={sort}
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
            options={SORT_OPTIONS}
          />
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-4 text-xs font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-base-200 pt-3 text-xs text-base-content/55">
            <span>Filters are active.</span>
            <button type="button" onClick={clearFilters} className="font-bold text-brand-700 underline underline-offset-2">
              Clear all filters
            </button>
          </div>
        )}
      </Panel>

      {/* Content */}
      {loading && !data ? (
        <TableSkeleton rows={4} cols={4} />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load your listings" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Tag}
          title={hasFilters ? "No listings match your filters" : "You haven't created any listings yet"}
          description={
            hasFilters
              ? "Try a different search term or clear the filters to see all of your listings."
              : "List something you no longer need — it takes about two minutes. Once approved, buyers across Bangladesh can find it."
          }
          action={
            hasFilters ? (
              <button type="button" onClick={clearFilters} className="btn-brand !px-5 !py-2.5">
                Clear filters
              </button>
            ) : (
              <Link href="/dashboard/seller/listings/new" className="btn-coral !px-5 !py-2.5">
                <CirclePlus className="h-4 w-4" /> Add your first listing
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
              <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span> listing
              {(pagination?.total ?? items.length) === 1 ? "" : "s"}
              {status ? ` · ${LISTING_STATUS_LABELS[status]}` : ""}
            </p>
          </div>

          <div className={`space-y-3 transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
            {items.map((listing) => {
              const isSold = listing.status === "sold";
              const isApproved = listing.status === "approved";
              return (
                <article
                  key={listing.id}
                  className="rounded-3xl border border-base-300/70 bg-base-100 p-4 shadow-[0_8px_30px_rgba(22,48,43,0.04)] transition hover:border-brand-600/25 hover:shadow-[0_12px_36px_rgba(22,48,43,0.07)] sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    {/* Image + main info */}
                    <div className="flex min-w-0 flex-1 gap-3.5">
                      <Link
                        href={isApproved ? `/listings/${listing.id}` : `/dashboard/seller/listings/${listing.id}/edit`}
                        className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand-200 sm:h-28 sm:w-28"
                        aria-label={listing.title}
                      >
                        <SmartImage
                          src={imageUrl(listing.images)}
                          alt={listing.title}
                          className="h-full w-full object-cover transition duration-300 hover:scale-105"
                        />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
                          <h2 className="min-w-0 flex-1 text-sm font-extrabold leading-snug text-base-content sm:text-base">
                            {isApproved ? (
                              <Link href={`/listings/${listing.id}`} className="hover:text-brand-800 hover:underline">
                                {listing.title}
                              </Link>
                            ) : (
                              listing.title
                            )}
                          </h2>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={listing.status} label={LISTING_STATUS_LABELS[listing.status]} />
                          {listing.isFeatured && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold leading-none text-amber-800">
                              <Sparkles className="h-3 w-3" /> Featured
                            </span>
                          )}
                          <ConditionBadge condition={listing.condition} />
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-base-content/50">
                          <span className="text-sm font-extrabold text-brand-900">{formatBDT(listing.price)}</span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" /> {formatNumber(listing.views || 0)} view{listing.views === 1 ? "" : "s"}
                          </span>
                          {listing.category?.name && <span>{listing.category.name}</span>}
                          {listing.location && <span>{listing.location}</span>}
                          <span title={formatDate(listing.createdAt)}>Listed {timeAgo(listing.createdAt)}</span>
                        </div>

                        {isApproved && (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-base-content/55">
                            {listing.description}
                          </p>
                        )}

                        {STATUS_NOTES[listing.status] && (
                          <div
                            className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${
                              listing.status === "rejected"
                                ? "border-rose-200 bg-rose-50 text-rose-800"
                                : "border-amber-200 bg-amber-50 text-amber-900"
                            }`}
                          >
                            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <p>
                              {listing.status === "rejected" && listing.rejectionReason && (
                                <>
                                  <strong>Reason:</strong> {listing.rejectionReason}
                                  <br />
                                </>
                              )}
                              {STATUS_NOTES[listing.status]}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-base-200 pt-3 lg:w-36 lg:flex-col lg:border-l lg:border-t-0 lg:items-stretch lg:pl-4 lg:pt-0">
                      {isSold ? (
                        <span
                          className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-200/50 px-4 py-2.5 text-xs font-bold text-base-content/40"
                          title="Sold listings can't be edited"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </span>
                      ) : (
                        <Link
                          href={`/dashboard/seller/listings/${listing.id}/edit`}
                          className="btn-outline-brand !px-4 !py-2.5 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                      )}
                      {isApproved && (
                        <Link
                          href={`/listings/${listing.id}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-xs font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> View live
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(listing)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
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
                Showing {items.length} of {pagination.total} listing{pagination.total === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this listing?"
        description={
          deleteTarget
            ? `"${deleteTarget.title}" will be removed from the marketplace. If buyers have already ordered it, the listing is hidden instead of erased so their order history and receipts stay intact.`
            : ""
        }
        confirmLabel={deleting ? "Deleting…" : "Yes, delete listing"}
        cancelLabel="Keep listing"
        tone="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
