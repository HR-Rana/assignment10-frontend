"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquareQuote, ShoppingBag, Star } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import StarRating from "@/components/ui/StarRating";
import Pagination from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { buildQuery, formatDate, imageUrl, shortId } from "@/lib/format";

function ReviewCardSkeleton() {
  return (
    <div className="soft-card space-y-3 p-5" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Skeleton className="h-16 w-16 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <Skeleton className="h-3.5 w-28" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}

export default function MyReviewsPage() {
  const { authedApi } = useAuth();
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useFetch(
    () => authedApi(`/reviews/mine${buildQuery({ page, limit: 6 })}`),
    [page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Bechedaw"
        title="My Reviews"
        description="Every review you've shared after a completed purchase. Honest feedback keeps Bechedaw trustworthy for everyone."
        actions={
          <Link href="/dashboard/user/orders" className="btn-outline-brand !px-4 !py-2.5 text-sm">
            My orders <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {loading && !data ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <ReviewCardSkeleton key={index} />
          ))}
        </div>
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load your reviews" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Star}
          title="You haven't reviewed anything yet"
          description="After an order is delivered and paid, open it from My Orders and share how the purchase went. Your review helps other buyers choose confidently."
          action={
            <Link href="/dashboard/user/orders" className="btn-brand !px-5 !py-2.5">
              <ShoppingBag className="h-4 w-4" /> Go to my orders
            </Link>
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

          <div className={`space-y-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
            {items.map((review) => {
              const listing = review.listing;
              const sellerName = review.seller?.businessName || review.seller?.name || "Bechedaw seller";
              return (
                <article key={review.id} className="soft-card p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {listing ? (
                      <Link
                        href={`/listings/${listing.id}`}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sand-200"
                        aria-label={listing.title}
                      >
                        <SmartImage
                          src={imageUrl(listing.images)}
                          alt={listing.title}
                          className="h-full w-full object-cover transition duration-300 hover:scale-105"
                        />
                      </Link>
                    ) : (
                      <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-base-200 text-base-content/30">
                        <ShoppingBag className="h-7 w-7" />
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="truncate text-sm font-extrabold text-base-content">
                            {listing?.title || "Purchased item"}
                          </h2>
                          <p className="mt-0.5 text-xs text-base-content/55">Sold by {sellerName}</p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800">
                          <MessageSquareQuote className="h-3 w-3" /> Verified purchase
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <StarRating value={review.rating} size={15} />
                        <span className="text-xs font-extrabold text-base-content/75">{review.rating}.0</span>
                        <span className="text-[11px] text-base-content/40">· {formatDate(review.createdAt)}</span>
                      </div>

                      <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-base-content/75">
                        {review.comment}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-base-200 pt-3">
                        <Link
                          href={`/dashboard/user/orders/${review.orderId}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 underline-offset-2 hover:underline"
                        >
                          View order #{shortId(review.orderId)} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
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
                Showing {items.length} of {pagination.total} review{pagination.total === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
