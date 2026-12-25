"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  CircleCheck,
  CircleX,
  Eye,
  ExternalLink,
  RefreshCw,
  Sparkles,
  Star,
  Tag,
  Trash2,
  UserRound,
} from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Pagination from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { ConditionBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { FilterSelect, Panel, SearchInput } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useDebounced, useFetch } from "@/lib/hooks";
import { CONDITIONS, LISTING_STATUS_LABELS, SORT_OPTIONS } from "@/lib/constants";
import { buildQuery, formatBDT, formatDate, formatNumber, imageUrl, shortId } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Live" },
  { value: "rejected", label: "Needs changes" },
  { value: "sold", label: "Sold" },
];

const FEATURED_OPTIONS = [
  { value: "", label: "Featured: any" },
  { value: "true", label: "Featured only" },
  { value: "false", label: "Not featured" },
];

const CONDITION_OPTIONS = [{ value: "", label: "Any condition" }, ...CONDITIONS];

export default function AdminListingsClient() {
  const searchParams = useSearchParams();
  const { authedApi } = useAuth();

  const sellerId = searchParams.get("sellerId") || "";

  const [searchInput, setSearchInput] = useState(() => searchParams.get("search") || "");
  const debouncedSearch = useDebounced(searchInput, 350);
  const [status, setStatus] = useState(() => searchParams.get("status") || "");
  const [category, setCategory] = useState(() => searchParams.get("category") || "");
  const [condition, setCondition] = useState(() => searchParams.get("condition") || "");
  const [featured, setFeatured] = useState(() => {
    const value = searchParams.get("featured");
    return value === "true" || value === "false" ? value : "";
  });
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [busyId, setBusyId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removeReason, setRemoveReason] = useState("");
  const [removing, setRemoving] = useState(false);

  const { data: categoriesData } = useFetch(() => authedApi("/categories"), []);
  const categories = categoriesData?.categories || [];

  const { data, loading, error, reload } = useFetch(
    () =>
      authedApi(
        `/admin/listings${buildQuery({
          search: debouncedSearch,
          status,
          category,
          condition,
          featured,
          includeDeleted: includeDeleted ? "true" : "",
          sellerId,
          sort,
          page,
          limit: 10,
        })}`,
      ),
    [debouncedSearch, status, category, condition, featured, includeDeleted, sellerId, sort, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(searchInput || status || category || condition || featured || includeDeleted || sellerId);

  const clearFilters = () => {
    setSearchInput("");
    setStatus("");
    setCategory("");
    setCondition("");
    setFeatured("");
    setIncludeDeleted(false);
    setSort("newest");
    setPage(1);
    if (sellerId) {
      // Drop the seller scope from the URL without navigating away from the page.
      const url = new URL(window.location.href);
      url.searchParams.delete("sellerId");
      url.searchParams.delete("status");
      url.searchParams.delete("search");
      url.searchParams.delete("category");
      url.searchParams.delete("condition");
      url.searchParams.delete("featured");
      window.history.replaceState(null, "", url.pathname + (url.search || ""));
    }
  };

  const runAction = async (listing, path, options, successFallback) => {
    setBusyId(listing.id);
    try {
      const res = await authedApi(path, { method: options.method || "PATCH", body: options.body });
      toast.success(res?.message || successFallback);
      return res;
    } catch (err) {
      toast.error(err?.message || "Could not update this listing.");
      return null;
    } finally {
      setBusyId(null);
    }
  };

  const approve = async (listing) => {
    const res = await runAction(listing, `/admin/listings/${listing.id}/approve`, { method: "PATCH" }, "Listing approved.");
    if (res) reload();
  };

  const toggleFeatured = async (listing) => {
    const res = await runAction(
      listing,
      `/admin/listings/${listing.id}/feature`,
      { method: "PATCH", body: { isFeatured: !listing.isFeatured } },
      listing.isFeatured ? "Listing removed from featured." : "Listing featured.",
    );
    if (res) reload();
  };

  const openReject = (listing) => {
    setRejectTarget(listing);
    setRejectReason("");
    setRejectError("");
  };

  const submitReject = async () => {
    if (!rejectTarget) return;
    const reason = rejectReason.trim();
    if (reason.length < 3) {
      setRejectError("Please give the seller a clear reason (at least 3 characters).");
      return;
    }
    if (reason.length > 500) {
      setRejectError("Reason must be 500 characters or fewer.");
      return;
    }
    setRejecting(true);
    const res = await runAction(
      rejectTarget,
      `/admin/listings/${rejectTarget.id}/reject`,
      { method: "PATCH", body: { reason } },
      "Listing rejected.",
    );
    setRejecting(false);
    if (res) {
      setRejectTarget(null);
      reload();
    }
  };

  const openRemove = (listing) => {
    setRemoveTarget(listing);
    setRemoveReason("");
  };

  const submitRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    const reason = removeReason.trim();
    const res = await runAction(
      removeTarget,
      `/admin/listings/${removeTarget.id}`,
      { method: "DELETE", body: reason ? { reason } : {} },
      "Listing removed.",
    );
    setRemoving(false);
    if (res) {
      setRemoveTarget(null);
      reload();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin tools"
        title="Moderate Listings"
        description="Every new or edited listing waits here for approval. Approve genuine listings, reject ones that need changes with a clear reason, feature standout items on the homepage, or soft-remove policy violations without breaking order history."
        actions={
          <button type="button" onClick={reload} disabled={loading} className="btn-outline-brand !px-4 !py-2.5 text-sm">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      {sellerId && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs font-semibold text-brand-900">
          <span className="inline-flex items-center gap-1.5">
            <UserRound className="h-4 w-4" /> Showing listings from one seller account only.
          </span>
          <button type="button" onClick={clearFilters} className="font-bold underline underline-offset-2">
            Show all sellers
          </button>
        </div>
      )}

      {/* Filters */}
      <Panel bodyClassName="!py-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">Search</label>
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Title, description or location…"
              label="Search listings"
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
            label="Category"
            value={category}
            onChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
            options={[{ value: "", label: "All categories" }, ...categories.map((item) => ({ value: item.id, label: item.name }))]}
          />
          <FilterSelect
            label="Condition"
            value={condition}
            onChange={(value) => {
              setCondition(value);
              setPage(1);
            }}
            options={CONDITION_OPTIONS}
          />
          <FilterSelect
            label="Featured"
            value={featured}
            onChange={(value) => {
              setFeatured(value);
              setPage(1);
            }}
            options={FEATURED_OPTIONS}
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
          <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border border-base-300 bg-base-100 px-3.5 py-2.5 text-xs font-bold text-base-content/70 transition hover:border-brand-600/40">
            <input
              type="checkbox"
              checked={includeDeleted}
              onChange={(event) => {
                setIncludeDeleted(event.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-base-300 accent-brand-700"
            />
            Show removed listings
          </label>
          {hasFilters && (
            <div className="flex items-end">
              <button
                type="button"
                onClick={clearFilters}
                className="h-10 w-full rounded-xl border border-base-300 px-3.5 text-xs font-bold text-base-content/65 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </Panel>

      {/* Content */}
      {loading && !data ? (
        <TableSkeleton rows={6} cols={6} />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load listings" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Tag}
          title={hasFilters ? "No listings match these filters" : "No listings yet"}
          description={
            hasFilters
              ? "Try a different search term, status or category, or clear the filters."
              : "Listings created by sellers will show up here for moderation."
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
              <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span> listing
              {(pagination?.total ?? items.length) === 1 ? "" : "s"}
              {status ? ` · ${LISTING_STATUS_LABELS[status] || status}` : ""}
            </p>
          </div>

          <div className={`space-y-3 transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
            {items.map((listing) => {
              const isSold = listing.status === "sold";
              const isDeleted = Boolean(listing.isDeleted);
              const busy = busyId === listing.id;
              const live = listing.status === "approved" && !isDeleted;
              const sellerName = listing.seller?.businessName || listing.seller?.name || "Unknown seller";

              return (
                <article
                  key={listing.id}
                  className={`rounded-3xl border bg-base-100 p-4 shadow-[0_8px_30px_rgba(22,48,43,0.04)] transition sm:p-5 ${
                    isDeleted ? "border-rose-200/70 bg-rose-50/20" : "border-base-300/70 hover:border-brand-600/25"
                  }`}
                >
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
                    {/* Main */}
                    <div className="flex min-w-0 flex-1 gap-3.5">
                      <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-sand-200 sm:h-28 sm:w-28">
                        <SmartImage
                          src={imageUrl(listing.images)}
                          alt={listing.title}
                          className={`h-full w-full object-cover ${isDeleted ? "opacity-60 grayscale" : ""}`}
                        />
                        <span className="absolute left-1.5 top-1.5 rounded-md bg-neutral/70 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-white backdrop-blur">
                          #{shortId(listing.id)}
                        </span>
                      </span>

                      <div className="min-w-0 flex-1">
                        <h2 className="text-sm font-extrabold leading-snug text-base-content sm:text-base">
                          {live ? (
                            <Link href={`/listings/${listing.id}`} className="hover:text-brand-800 hover:underline">
                              {listing.title}
                            </Link>
                          ) : (
                            listing.title
                          )}
                        </h2>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={listing.status} label={LISTING_STATUS_LABELS[listing.status]} />
                          {isDeleted && <StatusBadge status="banned" label="Removed" />}
                          {listing.isFeatured && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold leading-none text-amber-800">
                              <Sparkles className="h-3 w-3" /> Featured
                            </span>
                          )}
                          {listing.condition && <ConditionBadge condition={listing.condition} />}
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-base-content/50">
                          <span className="text-sm font-extrabold text-brand-900">{formatBDT(listing.price)}</span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" /> {formatNumber(listing.views || 0)} view{listing.views === 1 ? "" : "s"}
                          </span>
                          {listing.category?.name && (
                            <Link
                              href={`/categories/${listing.category.slug || listing.category.id}`}
                              className="font-semibold text-brand-700 hover:underline"
                            >
                              {listing.category.name}
                            </Link>
                          )}
                          {listing.location && <span>{listing.location}</span>}
                          <span title={formatDate(listing.createdAt)}>Submitted {formatDate(listing.createdAt)}</span>
                        </div>

                        <p className="mt-2 text-xs text-base-content/55">
                          Seller:{" "}
                          {listing.seller?.id ? (
                            <Link
                              href={`/dashboard/admin/users/${listing.seller.id}`}
                              className="font-bold text-base-content/75 hover:text-brand-800 hover:underline"
                            >
                              {sellerName}
                            </Link>
                          ) : (
                            <span className="font-bold text-base-content/75">{sellerName}</span>
                          )}
                          {listing.seller?.email ? <span className="text-base-content/40"> · {listing.seller.email}</span> : null}
                        </p>

                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-base-content/55">{listing.description}</p>

                        {listing.rejectionReason && listing.status === "rejected" && (
                          <p
                            className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${
                              isDeleted ? "border-rose-200 bg-rose-50 text-rose-800" : "border-rose-200 bg-rose-50 text-rose-800"
                            }`}
                          >
                            <CircleX className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>
                              <strong>{isDeleted ? "Removal reason:" : "Rejection reason:"}</strong> {listing.rejectionReason}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 flex-col gap-2 border-t border-base-200 pt-3 xl:w-48 xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
                      {!isDeleted && !isSold && listing.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => approve(listing)}
                          disabled={busy}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <CircleCheck className="h-3.5 w-3.5" /> {busy ? "Working…" : "Approve & publish"}
                        </button>
                      )}
                      {!isDeleted && !isSold && (
                        <button
                          type="button"
                          onClick={() => openReject(listing)}
                          disabled={busy}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                        >
                          <CircleX className="h-3.5 w-3.5" /> {listing.status === "rejected" ? "Update rejection" : "Reject"}
                        </button>
                      )}
                      {!isDeleted && listing.status === "approved" && (
                        <button
                          type="button"
                          onClick={() => toggleFeatured(listing)}
                          disabled={busy}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:opacity-60 ${
                            listing.isFeatured
                              ? "border-amber-300 bg-amber-100 text-amber-900 hover:bg-amber-200"
                              : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                          }`}
                        >
                          <Star className={`h-3.5 w-3.5 ${listing.isFeatured ? "fill-amber-500 text-amber-500" : ""}`} />
                          {listing.isFeatured ? "Unfeature" : "Feature on home"}
                        </button>
                      )}
                      {live && (
                        <Link
                          href={`/listings/${listing.id}`}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-xs font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> View live
                        </Link>
                      )}
                      {!isDeleted && (
                        <button
                          type="button"
                          onClick={() => openRemove(listing)}
                          disabled={busy}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-xs font-bold text-base-content/60 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      )}
                      {isDeleted && (
                        <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-center text-[11px] font-bold leading-snug text-rose-700">
                          Hidden from the marketplace
                        </span>
                      )}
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

      {/* Reject modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => {
          if (!rejecting) setRejectTarget(null);
        }}
        size="md"
        title="Reject listing"
        description={
          rejectTarget
            ? `Tell the seller what needs fixing in "${rejectTarget.title}". They'll see this reason on their listings page and in a notification.`
            : ""
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              disabled={rejecting}
              className="rounded-xl border border-base-300 bg-base-100 px-4 py-2.5 text-sm font-bold text-base-content/75 transition hover:bg-base-200 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitReject}
              disabled={rejecting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-700 disabled:opacity-60"
            >
              {rejecting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <CircleX className="h-4 w-4" />}
              {rejecting ? "Rejecting…" : "Reject listing"}
            </button>
          </>
        }
      >
        <label htmlFor="reject-reason" className="field-label">
          Reason for rejection
        </label>
        <textarea
          id="reject-reason"
          rows={4}
          maxLength={500}
          value={rejectReason}
          onChange={(event) => {
            setRejectReason(event.target.value);
            setRejectError("");
          }}
          placeholder="e.g. The photos don't clearly show the item, and the description is missing key details. Please add clearer photos and mention any faults."
          className="field-textarea"
          aria-invalid={rejectError ? "true" : undefined}
        />
        <div className="mt-1 flex items-start justify-between gap-3">
          {rejectError ? (
            <p className="field-error !mt-0">{rejectError}</p>
          ) : (
            <span className="text-[11px] text-base-content/45">Minimum 3 characters · the listing becomes hidden until the seller fixes it.</span>
          )}
          <span className="shrink-0 text-[11px] text-base-content/40">{rejectReason.length}/500</span>
        </div>
      </Modal>

      {/* Remove confirm */}
      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove this listing from the marketplace?"
        description={
          removeTarget
            ? `"${removeTarget.title}" will be hidden immediately (soft-removed) and the seller will be notified. Existing orders and receipts keep their full history — nothing is erased.`
            : ""
        }
        confirmLabel={removing ? "Removing…" : "Yes, remove listing"}
        cancelLabel="Keep listing"
        tone="danger"
        loading={removing}
        onConfirm={submitRemove}
        onCancel={() => {
          if (!removing) setRemoveTarget(null);
        }}
      >
        <label htmlFor="remove-reason" className="field-label">
          Reason <span className="font-normal text-base-content/45">(optional — shown to the seller)</span>
        </label>
        <textarea
          id="remove-reason"
          rows={3}
          maxLength={300}
          value={removeReason}
          onChange={(event) => setRemoveReason(event.target.value)}
          placeholder="e.g. Listing violates Bechedaw's prohibited items policy."
          className="field-textarea"
        />
        <div className="mt-1 flex justify-between text-[11px] text-base-content/45">
          <span>Defaults to “Removed by admin moderation”.</span>
          <span>{removeReason.length}/300</span>
        </div>
      </ConfirmDialog>
    </div>
  );
}
