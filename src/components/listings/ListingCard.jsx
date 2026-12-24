"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Clock, Eye, Heart, MapPin, Sparkles } from "lucide-react";
import SmartImage from "@/components/ui/SmartImage";
import Avatar from "@/components/ui/Avatar";
import StarRating from "@/components/ui/StarRating";
import { ConditionBadge } from "@/components/ui/StatusBadge";
import { Spinner } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { timeAgo, formatBDT, imageUrl } from "@/lib/format";

export default function ListingCard({ listing, className = "" }) {
  const router = useRouter();
  const { user, authedApi, refreshUser } = useAuth();
  const [saving, setSaving] = useState(false);

  if (!listing) return null;

  const seller = listing.seller || {};
  const sellerName = seller.businessName || seller.name || "Bechedaw seller";
  const ownListing = Boolean(user && seller.id && user.id === seller.id);
  const wishlisted = Boolean(user?.wishlist?.includes(listing.id));
  const canSave = user && !ownListing && listing.status === "approved";
  const isSold = listing.status === "sold";

  const toggleWishlist = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      toast.info("Log in to save items to your wishlist.");
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }
    if (saving || !canSave) return;
    setSaving(true);
    try {
      if (wishlisted) {
        await authedApi(`/users/wishlist/${listing.id}`, { method: "DELETE" });
        toast.success("Removed from your wishlist");
      } else {
        await authedApi(`/users/wishlist/${listing.id}`, { method: "POST" });
        toast.success("Saved to your wishlist");
      }
      await refreshUser();
    } catch (error) {
      toast.error(error.message || "Could not update your wishlist");
    } finally {
      setSaving(false);
    }
  };

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-base-300/70 bg-base-100 shadow-[0_6px_24px_rgba(22,48,43,0.045)] transition duration-300 hover:-translate-y-1 hover:border-brand-600/25 hover:shadow-[0_18px_44px_rgba(22,48,43,0.11)] ${className}`}
    >
      <Link href={`/listings/${listing.id}`} className="relative block aspect-[4/3] overflow-hidden bg-sand-100" aria-label={listing.title}>
        <SmartImage
          src={imageUrl(listing.images)}
          alt={listing.title}
          className={`h-full w-full object-cover transition duration-700 group-hover:scale-[1.06] ${isSold ? "grayscale-[35%]" : ""}`}
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <ConditionBadge condition={listing.condition} />
            {listing.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50/95 px-2.5 py-1 text-[11px] font-bold leading-none text-amber-800 backdrop-blur">
                <Sparkles className="h-3 w-3" /> Featured
              </span>
            )}
          </div>
        </div>
        {isSold && (
          <span className="absolute bottom-3 left-3 rounded-full bg-neutral/90 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
            Sold
          </span>
        )}
        {listing.status === "pending" && (
          <span className="absolute bottom-3 left-3 rounded-full bg-amber-500/95 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
            Pending review
          </span>
        )}
        {listing.status === "rejected" && (
          <span className="absolute bottom-3 left-3 rounded-full bg-rose-600/95 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
            Needs changes
          </span>
        )}
      </Link>

      {canSave && (
        <button
          type="button"
          onClick={toggleWishlist}
          disabled={saving}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
          className={`absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition ${
            wishlisted
              ? "border-rose-200 bg-white text-rose-500 shadow-md"
              : "border-white/60 bg-white/85 text-base-content/60 hover:bg-white hover:text-rose-500"
          }`}
        >
          {saving ? <Spinner className="h-4 w-4" /> : <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />}
        </button>
      )}

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-700">
            {listing.category?.name || "Marketplace"}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-base-content/45">
            <Eye className="h-3.5 w-3.5" /> {listing.views ?? 0}
          </span>
        </div>

        <Link href={`/listings/${listing.id}`} className="mt-1.5 block">
          <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug text-base-content transition group-hover:text-brand-800">
            {listing.title}
          </h3>
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-base-content/55">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-brand-600" /> {listing.location}
          </span>
          <span className="text-base-content/25">•</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {timeAgo(listing.createdAt)}
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-2">
          <p className="text-xl font-extrabold tracking-tight text-brand-900">{formatBDT(listing.price)}</p>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-base-200 pt-3.5">
            <div className="flex min-w-0 items-center gap-2">
              <Avatar src={seller.profileImage} name={sellerName} size="xs" />
              <span className="truncate text-xs font-bold text-base-content/70">{sellerName}</span>
            </div>
            <StarRating value={seller.ratingAverage || 0} size={12} showValue />
          </div>
        </div>
      </div>
    </article>
  );
}
