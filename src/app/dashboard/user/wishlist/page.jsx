"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Heart, RefreshCw } from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { ListingCardSkeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";

/** Turn the raw populated wishlist documents into the public listing card shape. */
function toListingCard(raw) {
  const categoryObj = raw.categoryId && typeof raw.categoryId === "object" ? raw.categoryId : null;
  const sellerObj = raw.sellerId && typeof raw.sellerId === "object" ? raw.sellerId : null;
  return {
    id: String(raw.id || raw._id),
    title: raw.title,
    description: raw.description,
    images: raw.images || [],
    price: raw.price,
    condition: raw.condition,
    location: raw.location,
    status: raw.status,
    isFeatured: Boolean(raw.isFeatured),
    views: raw.views || 0,
    createdAt: raw.createdAt,
    category: categoryObj
      ? { id: String(categoryObj._id || categoryObj.id || ""), name: categoryObj.name, slug: categoryObj.slug }
      : null,
    seller: sellerObj
      ? {
          id: String(sellerObj._id || sellerObj.id || ""),
          name: sellerObj.name || "",
          profileImage: sellerObj.profileImage || "",
          businessName: sellerObj.businessName || "",
          ratingAverage: Number(sellerObj.ratingAverage || 0),
          ratingCount: Number(sellerObj.ratingCount || 0),
        }
      : null,
  };
}

export default function WishlistPage() {
  const { user, authedApi } = useAuth();
  const wishlistKey = (user?.wishlist || []).join(",");

  const { data, loading, error, reload } = useFetch(() => authedApi("/users/wishlist"), [wishlistKey]);

  const items = useMemo(() => {
    const saved = Array.isArray(user?.wishlist) ? new Set(user.wishlist) : null;
    return (data?.items || [])
      .map(toListingCard)
      .filter((listing) => listing.status === "approved")
      .filter((listing) => !saved || saved.has(listing.id));
  }, [data, user?.wishlist]);

  const showSkeleton = loading && !data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Bechedaw"
        title="Wishlist"
        description="Treasures you've saved for later. Tap the heart on a card to remove it, or open a listing to buy it before someone else does."
        actions={
          <Link href="/listings" className="btn-outline-brand !px-4 !py-2.5 text-sm">
            Browse more <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {showSkeleton ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading wishlist" role="status">
          {Array.from({ length: 6 }).map((_, index) => (
            <ListingCardSkeleton key={index} />
          ))}
        </div>
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load your wishlist" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={loading ? "Checking your wishlist…" : "Your wishlist is empty"}
          description="Found something you love? Tap the heart on any listing and it will wait for you right here."
          action={
            <Link href="/listings" className="btn-coral !px-5 !py-2.5">
              Explore listings <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-base-content/60">
              <span className="font-extrabold text-base-content">{items.length}</span> saved item{items.length === 1 ? "" : "s"}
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

          {error && (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
              {error.message}{" "}
              <button type="button" onClick={reload} className="underline">
                Retry
              </button>
            </p>
          )}

          <div className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
            {items.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>

          <div className="flex items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100/60 px-5 py-5 text-center">
            <p className="text-xs leading-relaxed text-base-content/55">
              Items are removed from your wishlist automatically once they&apos;re sold or taken down by the seller.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
