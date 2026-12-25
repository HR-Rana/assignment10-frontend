"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ExternalLink, MessageSquareText, RefreshCw, Star, Trash2 } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import SmartImage from "@/components/ui/SmartImage";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Pagination from "@/components/ui/Pagination";
import StarRating from "@/components/ui/StarRating";
import { Skeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { FilterSelect, Panel, SearchInput } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useDebounced, useFetch } from "@/lib/hooks";
import { buildQuery, formatDateTime, imageUrl, shortId } from "@/lib/format";

const RATING_OPTIONS = [
  { value: "", label: "Any rating" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
];

function ReviewSkeleton() {
  return (
    <div className="soft-card space-y-3 p-5" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}

export default function AdminReviewsPage() {
  const { authedApi } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounced(searchInput, 350);
  const [rating, setRating] = useState("");
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { data, loading, error, reload } = useFetch(
    () =>
      authedApi(
        `/admin/reviews${buildQuery({
          search: debouncedSearch,
          rating,
          page,
          limit: 8,
        })}`,
      ),
    [debouncedSearch, rating, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(searchInput || rating);

  const clearFilters = () => {
    setSearchInput("");
    setRating("");
    setPage(1);
  };

  const submitDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await authedApi(`/admin/reviews/${deleteTarget.id}`, { method: "DELETE" });
      toast.success(res?.message || "Review removed.");
      setDeleteTarget(null);
      if (items.length === 1 && page > 1) setPage((value) => value - 1);
      else reload();
    } catch (err) {
      toast.error(err?.message || "Could not delete this review.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin tools"
        title="Review Moderation"
        description="Search buyer reviews by reviewer, seller, listing or text. Removing an abusive review permanently deletes it, recomputes the seller's average rating and notifies the reviewer."
        actions={
          <button type="button" onClick={reload} disabled={loading} className="btn-outline-brand !px-4 !py-2.5 text-sm">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      {/* Filters */}
      <Panel bodyClassName="!py-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_170px_auto] sm:items-end">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">Search</label>
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Reviewer, seller, listing or comment text…"
              label="Search reviews"
            />
          </div>
          <FilterSelect
            label="Rating"
            value={rating}
            onChange={(value) => {
              setRating(value);
              setPage(1);
            }}
            options={RATING_OPTIONS}
          />
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="h-10 rounded-xl border border-base-300 px-4 text-xs font-bold text-base-content/65 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </Panel>

      {/* Content */}
      {loading && !data ? (
        <div className="space-y-3">
          <ReviewSkeleton />
          <ReviewSkeleton />
          <ReviewSkeleton />
        </div>
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load reviews" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title={hasFilters ? "No reviews match these filters" : "No reviews yet"}
          description={
            hasFilters
              ? "Try a different search term or rating, or clear the filters to see everything."
              : "Reviews left by buyers after delivered orders will show up here for moderation."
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
              <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span> review
              {(pagination?.total ?? items.length) === 1 ? "" : "s"}
              {rating ? ` · ${rating} star${rating === "1" ? "" : "s"}` : ""}
            </p>
          </div>

          <div className={`space-y-3 transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
            {items.map((review) => (
              <article
                key={review.id}
                className="rounded-3xl border border-base-300/70 bg-base-100 p-4 shadow-[0_8px_30px_rgba(22,48,43,0.04)] transition hover:border-brand-600/25 sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  {/* Listing thumb + review body */}
                  <div className="flex min-w-0 flex-1 gap-3.5">
                    <span className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sand-200 sm:h-24 sm:w-24">
                      <SmartImage
                        src={imageUrl(review.listing?.images)}
                        alt={review.listing?.title || "Reviewed listing"}
                        className="h-full w-full object-cover"
                      />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-base-content">
                            {review.listing?.title || "Listing unavailable"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-base-content/50">
                            Sold by{" "}
                            <Link
                              href={`/dashboard/admin/users/${review.seller?.id}`}
                              className="font-bold text-base-content/70 hover:text-brand-800 hover:underline"
                            >
                              {review.seller?.businessName || review.seller?.name || "seller"}
                            </Link>{" "}
                            · Order #{shortId(review.orderId)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <StarRating value={review.rating} size={13} showValue />
                        </div>
                      </div>

                      <blockquote className="mt-2.5 rounded-2xl border border-base-200 bg-base-200/25 px-3.5 py-3 text-sm leading-relaxed text-base-content/75">
                        “{review.comment}”
                      </blockquote>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-base-content/50">
                        <span className="inline-flex items-center gap-1.5">
                          <Avatar src={review.reviewer?.profileImage} name={review.reviewer?.name || "Buyer"} size="xs" />
                          <Link
                            href={`/dashboard/admin/users/${review.reviewer?.id}`}
                            className="font-bold text-base-content/70 hover:text-brand-800 hover:underline"
                          >
                            {review.reviewer?.name || "Buyer"}
                          </Link>
                        </span>
                        <span>{review.reviewer?.email}</span>
                        <span>· {formatDateTime(review.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-base-200 pt-3 lg:w-40 lg:flex-col lg:items-stretch lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
                    <Link
                      href={`/dashboard/admin/orders/${review.orderId}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-3.5 py-2.5 text-xs font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View order
                    </Link>
                    {review.listing?.id && (
                      <Link
                        href={`/dashboard/admin/listings?search=${encodeURIComponent(review.listing.title || "")}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-base-300 bg-base-100 px-3.5 py-2.5 text-xs font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800"
                      >
                        <Star className="h-3.5 w-3.5" /> Listing
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(review)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete review
                    </button>
                  </div>
                </div>
              </article>
            ))}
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
                Showing {items.length} of {pagination.total} review{pagination.total === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this review permanently?"
        description={
          deleteTarget
            ? `The ${deleteTarget.rating}-star review by ${deleteTarget.reviewer?.name || "this buyer"} on "${deleteTarget.listing?.title || "this listing"}" will be erased. The seller's average rating is recalculated immediately and the reviewer is notified that moderation removed it.`
            : ""
        }
        confirmLabel={deleting ? "Deleting…" : "Yes, delete review"}
        cancelLabel="Keep review"
        tone="danger"
        loading={deleting}
        onConfirm={submitDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      >
        {deleteTarget && (
          <div className="mt-4 rounded-2xl border border-base-200 bg-base-200/30 px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <StarRating value={deleteTarget.rating} size={13} showValue />
              <span className="text-[11px] text-base-content/45">{formatDateTime(deleteTarget.createdAt)}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-base-content/65">“{deleteTarget.comment}”</p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
