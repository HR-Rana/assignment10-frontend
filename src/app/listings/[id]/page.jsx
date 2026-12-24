"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  BadgeCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Heart,
  MapPin,
  MessageSquareQuote,
  Package,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import StarRating from "@/components/ui/StarRating";
import SmartImage from "@/components/ui/SmartImage";
import { ConditionBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { Skeleton, Spinner } from "@/components/ui/Skeleton";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import ListingGrid from "@/components/listings/ListingGrid";
import PurchaseDialog from "@/components/listings/PurchaseDialog";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { formatBDT, formatDate, imageUrl, timeAgo } from "@/lib/format";
import { SAFETY_TIPS } from "@/lib/constants";

function DetailSkeleton() {
  return (
    <div className="container-page pb-16 pt-6" role="status" aria-label="Loading listing">
      <Skeleton className="h-4 w-56" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <Skeleton className="aspect-[16/11] w-full rounded-3xl" />
          <div className="flex gap-3">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-20 w-24 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="mt-6 h-9 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-72 w-full rounded-3xl" />
          <Skeleton className="h-40 w-full rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

export default function ListingDetailPage() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const { user, loading: authLoading, authedApi, refreshUser } = useAuth();

  const [activeImage, setActiveImage] = useState(0);
  const [buyOpen, setBuyOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data, loading, error, reload, setData } = useFetch(
    () => (user ? authedApi(`/listings/${id}`) : api(`/listings/${id}`)),
    [id, user?.id],
    { enabled: !authLoading && Boolean(id) },
  );

  const listing = data?.listing;
  const images = useMemo(() => {
    const list = Array.isArray(listing?.images) ? listing.images.filter(Boolean) : [];
    return list.length ? list : ["/images/placeholder.svg"];
  }, [listing]);

  useEffect(() => {
    setActiveImage(0);
  }, [listing?.id]);

  useEffect(() => {
    if (activeImage > images.length - 1) setActiveImage(0);
  }, [activeImage, images.length]);

  const busy = authLoading || (loading && !listing);
  const seller = listing?.seller || null;
  const sellerName = seller?.businessName || seller?.name || "Bechedaw seller";
  const isOwner = Boolean(user && seller?.id && user.id === seller.id);
  const wishlisted = Boolean(user?.wishlist?.includes(listing?.id)) || Boolean(data?.isWishlisted);
  const isAvailable = listing?.status === "approved";

  const handleBuy = () => {
    if (!user) {
      toast.info("Please log in to complete your purchase.");
      router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`);
      return;
    }
    if (isOwner || !isAvailable) return;
    setBuyOpen(true);
  };

  const toggleWishlist = async () => {
    if (!user) {
      toast.info("Log in to save items to your wishlist.");
      router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`);
      return;
    }
    if (saving || isOwner) return;
    setSaving(true);
    try {
      if (wishlisted) {
        await authedApi(`/users/wishlist/${listing.id}`, { method: "DELETE" });
        toast.success("Removed from your wishlist");
      } else {
        await authedApi(`/users/wishlist/${listing.id}`, { method: "POST" });
        toast.success("Saved to your wishlist");
      }
      setData((prev) => (prev ? { ...prev, isWishlisted: !wishlisted } : prev));
      await refreshUser();
    } catch (err) {
      toast.error(err.message || "Could not update your wishlist");
    } finally {
      setSaving(false);
    }
  };

  const shareListing = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: listing?.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Listing link copied to clipboard");
    } catch {
      // User dismissed the share sheet — no need to report an error.
    }
  };

  if (busy) return <DetailSkeleton />;

  if (error || !listing) {
    return (
      <div className="container-page pb-16 pt-10">
        {error?.status === 404 ? (
          <EmptyState
            icon={Package}
            title="This listing is no longer available"
            description="It may have been removed, sold, or is still waiting for admin approval. Explore other great finds on the marketplace."
            action={
              <Link href="/listings" className="btn-brand">
                Browse listings
              </Link>
            }
          />
        ) : (
          <ErrorState error={error} onRetry={reload} title="We couldn't load this listing" />
        )}
      </div>
    );
  }

  const conditionLabel = listing.condition;
  const showStatusNotice = listing.status !== "approved" && listing.status !== "sold";

  return (
    <>
      <div className="container-page pb-16 pt-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-base-content/50">
          <Link href="/" className="transition hover:text-brand-800">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/listings" className="transition hover:text-brand-800">
            Browse Listings
          </Link>
          {listing.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href={`/categories/${listing.category.slug}`} className="transition hover:text-brand-800">
                {listing.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="max-w-[220px] truncate text-base-content/70">{listing.title}</span>
        </nav>

        {/* Status notices */}
        {listing.status === "sold" && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-100 px-5 py-4">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
              <Package className="h-4 w-4" /> This item has been sold.
            </p>
            <Link href="/listings" className="text-sm font-bold text-brand-800 underline-offset-2 hover:underline">
              Find similar listings →
            </Link>
          </div>
        )}
        {showStatusNotice && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
            <p className="text-sm font-bold text-amber-900">
              This listing is <StatusBadge status={listing.status} className="!ml-1 align-middle" dot={false} /> and is
              only visible to you ({isOwner ? "the owner" : "an admin"}).
            </p>
            {listing.status === "rejected" && listing.rejectionReason && (
              <p className="mt-1.5 text-sm text-amber-800">
                Admin feedback: <span className="font-semibold">{listing.rejectionReason}</span>
              </p>
            )}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          {/* ---------------------------------- Gallery --------------------------------- */}
          <div className="order-1 min-w-0 lg:col-start-1 lg:row-start-1">
            <div className="group relative overflow-hidden rounded-3xl border border-base-300/70 bg-sand-100">
              <motion.div key={activeImage} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
                <SmartImage
                  src={images[activeImage]}
                  alt={`${listing.title} — photo ${activeImage + 1} of ${images.length}`}
                  className="aspect-[16/11] w-full object-cover"
                />
              </motion.div>

              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <ConditionBadge condition={conditionLabel} className="!bg-white/95 !text-xs" />
                  {listing.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50/95 px-2.5 py-1 text-[11px] font-bold leading-none text-amber-800 backdrop-blur">
                      <Sparkles className="h-3 w-3" /> Featured
                    </span>
                  )}
                  {listing.status === "sold" && (
                    <span className="rounded-full bg-neutral/90 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider leading-none text-white">
                      Sold
                    </span>
                  )}
                </div>
                {images.length > 1 && (
                  <span className="rounded-full bg-neutral/70 px-2.5 py-1 text-[11px] font-bold leading-none text-white backdrop-blur">
                    {activeImage + 1} / {images.length}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() => setActiveImage((index) => (index - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-white/90 text-base-content shadow-lg backdrop-blur transition hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => setActiveImage((index) => (index + 1) % images.length)}
                    className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-white/90 text-base-content shadow-lg backdrop-blur transition hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={`${image.slice(-24)}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View photo ${index + 1}`}
                    aria-current={index === activeImage ? "true" : undefined}
                    className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                      index === activeImage
                        ? "border-brand-700 ring-2 ring-brand-700/20"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <SmartImage src={image} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* --------------------------------- Purchase -------------------------------- */}
          <aside className="order-2 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="soft-card relative overflow-hidden p-6">
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand-500/10 blur-2xl" aria-hidden="true" />

              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-base-content/45">Price</p>
                  <p className="mt-1 text-[2rem] font-extrabold leading-none tracking-tight text-brand-900">
                    {formatBDT(listing.price)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleWishlist}
                    disabled={saving || isOwner || !isAvailable}
                    aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
                    aria-pressed={wishlisted}
                    title={isOwner ? "You can't save your own listing" : wishlisted ? "Remove from wishlist" : "Save to wishlist"}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition disabled:cursor-not-allowed disabled:opacity-45 ${
                      wishlisted
                        ? "border-rose-200 bg-rose-50 text-rose-600"
                        : "border-base-300 bg-base-100 text-base-content/60 hover:border-rose-200 hover:text-rose-600"
                    }`}
                  >
                    {saving ? <Spinner /> : <Heart className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`} />}
                  </button>
                  <button
                    type="button"
                    onClick={shareListing}
                    aria-label="Share listing"
                    title="Share listing"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-base-300 bg-base-100 text-base-content/60 transition hover:border-brand-600 hover:text-brand-800"
                  >
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ConditionBadge condition={conditionLabel} />
                {listing.category && (
                  <Link
                    href={`/categories/${listing.category.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200/60 px-2.5 py-1 text-[11px] font-bold leading-none text-base-content/70 transition hover:border-brand-600 hover:text-brand-800"
                  >
                    <Tag className="h-3 w-3" /> {listing.category.name}
                  </Link>
                )}
              </div>

              <h1 className="mt-4 text-xl font-extrabold leading-snug tracking-tight text-base-content sm:text-2xl">
                {listing.title}
              </h1>

              <ul className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-base-content/65">
                <li className="flex items-center gap-2 rounded-xl bg-base-200/50 px-3 py-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-brand-600" />
                  <span className="truncate font-semibold">{listing.location}</span>
                </li>
                <li className="flex items-center gap-2 rounded-xl bg-base-200/50 px-3 py-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-brand-600" />
                  <span className="truncate font-semibold">Posted {timeAgo(listing.createdAt)}</span>
                </li>
                <li className="flex items-center gap-2 rounded-xl bg-base-200/50 px-3 py-2.5">
                  <Eye className="h-4 w-4 shrink-0 text-brand-600" />
                  <span className="truncate font-semibold">{listing.views} views</span>
                </li>
                <li className="flex items-center gap-2 rounded-xl bg-base-200/50 px-3 py-2.5">
                  <Truck className="h-4 w-4 shrink-0 text-brand-600" />
                  <span className="truncate font-semibold">Delivery arranged</span>
                </li>
              </ul>

              {isOwner ? (
                <div className="mt-5 rounded-2xl border border-brand-700/15 bg-brand-50 px-4 py-3.5">
                  <p className="text-sm font-extrabold text-brand-900">This is your listing</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-brand-800/75">
                    You can&apos;t buy your own item. Manage it, edit details or track its status from your dashboard.
                  </p>
                  <Link
                    href={user.role === "admin" ? "/dashboard/admin/listings" : "/dashboard/seller/listings"}
                    className="btn-brand mt-3 w-full !py-2.5"
                  >
                    <Store className="h-4 w-4" /> Manage listing
                  </Link>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleBuy}
                    disabled={!isAvailable}
                    className="btn-brand mt-5 w-full !py-3.5 text-base disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <ShoppingBag className="h-5 w-5" />
                    {!isAvailable ? "Sold — no longer available" : "Buy Now"}
                  </button>
                  {!user && isAvailable && (
                    <p className="mt-2 text-center text-xs text-base-content/50">
                      You&apos;ll log in (or create a free account) before checkout.
                    </p>
                  )}
                  {isAvailable && (
                    <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-base-content/50">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Payment is verified on the server before
                      your order is confirmed
                    </p>
                  )}
                </>
              )}

              <div className="mt-5 border-t border-base-200 pt-4">
                <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-base-content/45">
                  Stay safe while buying
                </p>
                <ul className="space-y-1.5">
                  {SAFETY_TIPS.slice(0, 3).map((tip) => (
                    <li key={tip} className="flex items-start gap-2 text-xs leading-relaxed text-base-content/60">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-600" /> {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Seller card */}
            {seller && (
              <div className="soft-card mt-4 p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-base-content/45">Sold by</p>
                <div className="mt-3 flex items-center gap-3">
                  <Avatar src={seller.profileImage} name={sellerName} size="lg" ring />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-extrabold text-base-content">
                      <span className="truncate">{sellerName}</span>
                      <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" aria-label="Verified seller" />
                    </p>
                    {seller.businessName && seller.name && (
                      <p className="truncate text-xs text-base-content/55">Owner: {seller.name}</p>
                    )}
                    <div className="mt-1">
                      <StarRating value={seller.ratingAverage || 0} count={seller.ratingCount || 0} size={13} showValue />
                    </div>
                  </div>
                </div>
                {seller.businessDescription && (
                  <p className="mt-3 text-xs leading-relaxed text-base-content/60 line-clamp-3">{seller.businessDescription}</p>
                )}
                <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-base-content/45">
                  <CalendarDays className="h-3.5 w-3.5" /> Selling on Bechedaw since{" "}
                  {seller.createdAt ? formatDate(seller.createdAt, { day: undefined, month: "long", year: "numeric" }) : "recently"}
                </p>
              </div>
            )}
          </aside>

          {/* ------------------------- Description & detailed info ------------------------ */}
          <div className="order-3 min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
            <section className="soft-card p-6 sm:p-7">
              <h2 className="text-lg font-extrabold tracking-tight text-base-content">Description</h2>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-base-content/70">{listing.description}</p>

              <dl className="mt-7 grid gap-3 border-t border-base-200 pt-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Condition", value: <ConditionBadge condition={conditionLabel} /> },
                  {
                    label: "Category",
                    value: listing.category ? (
                      <Link href={`/categories/${listing.category.slug}`} className="font-bold text-brand-800 hover:underline">
                        {listing.category.name}
                      </Link>
                    ) : (
                      "—"
                    ),
                  },
                  { label: "Location", value: listing.location },
                  { label: "Listed on", value: formatDate(listing.createdAt) },
                ].map((row) => (
                  <div key={row.label} className="rounded-2xl bg-base-200/45 px-4 py-3">
                    <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-base-content/45">{row.label}</dt>
                    <dd className="mt-1.5 text-sm font-bold text-base-content/85">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Seller reviews */}
            {seller && (
              <section className="soft-card p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-base-content">Seller reviews</h2>
                    <p className="mt-1 text-sm text-base-content/55">
                      Verified feedback from delivered orders with {sellerName}.
                    </p>
                  </div>
                  <StarRating value={seller.ratingAverage || 0} count={seller.ratingCount || 0} size={16} showValue />
                </div>

                {data.sellerReviews?.length ? (
                  <ul className="mt-5 space-y-4">
                    {data.sellerReviews.map((review) => (
                      <li key={review.id} className="rounded-2xl border border-base-200 bg-base-200/25 p-4 sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <Avatar src={review.reviewer?.profileImage} name={review.reviewer?.name || "Buyer"} size="sm" />
                            <div>
                              <p className="text-sm font-extrabold text-base-content">{review.reviewer?.name || "Verified buyer"}</p>
                              <p className="text-[11px] text-base-content/50">{formatDate(review.createdAt)}</p>
                            </div>
                          </div>
                          <StarRating value={review.rating} size={13} />
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-base-content/75">“{review.comment}”</p>
                        {review.listingTitle && (
                          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-base-100 px-2.5 py-1 text-[11px] font-semibold text-base-content/55">
                            <Package className="h-3 w-3" /> {review.listingTitle}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-5 flex items-center gap-3 rounded-2xl border border-dashed border-base-300 px-4 py-5 text-sm text-base-content/55">
                    <MessageSquareQuote className="h-5 w-5 shrink-0 text-base-content/30" />
                    No reviews for this seller yet. Reviews appear here after buyers confirm delivery.
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        {/* Related listings */}
        {data.related?.length > 0 && (
          <section className="mt-14" aria-labelledby="related-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="eyebrow">You may also like</span>
                <h2 id="related-heading" className="mt-2.5 text-2xl font-extrabold tracking-tight text-base-content sm:text-[1.7rem]">
                  More in {listing.category?.name || "this category"}
                </h2>
              </div>
              {listing.category && (
                <Link href={`/categories/${listing.category.slug}`} className="text-sm font-bold text-brand-700 transition hover:text-brand-900">
                  View category →
                </Link>
              )}
            </div>
            <ListingGrid items={data.related} compact className="mt-6" />
          </section>
        )}
      </div>

      <PurchaseDialog open={buyOpen} onClose={() => setBuyOpen(false)} listing={listing} />
    </>
  );
}
