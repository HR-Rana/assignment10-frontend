"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Heart,
  MessageSquareQuote,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import StarRating from "@/components/ui/StarRating";
import SmartImage from "@/components/ui/SmartImage";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ChartSkeleton, Skeleton, StatCardsSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { Panel, BarMeter } from "@/components/dashboard/ui";
import { CHART_COLORS, DonutChart, TrendAreaChart } from "@/components/charts/Charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, SAFETY_TIPS, dashboardHomeFor } from "@/lib/constants";
import { formatBDT, formatDate, imageUrl, shortId, timeAgo } from "@/lib/format";
import { openAssistant } from "@/components/assistant/assistantBus";

const STATUS_COLORS = {
  pending: CHART_COLORS.amber,
  confirmed: CHART_COLORS.sky,
  shipped: CHART_COLORS.indigo,
  delivered: CHART_COLORS.emerald,
  cancelled: CHART_COLORS.slate,
  refunded: CHART_COLORS.violet,
};

const STATUS_METERS = {
  pending: "amber",
  confirmed: "sky",
  shipped: "brand",
  delivered: "emerald",
  cancelled: "slate",
  refunded: "violet",
};

export default function UserDashboardPage() {
  const { user, authedApi } = useAuth();
  const { data, loading, error, reload } = useFetch(() => authedApi("/dashboard/user"), []);

  if (loading && !data) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="soft-card space-y-3 p-6 sm:p-8">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-full max-w-lg" />
        </div>
        <StatCardsSkeleton count={4} />
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="soft-card p-5">
            <Skeleton className="mb-4 h-5 w-40" />
            <ChartSkeleton className="h-64" />
          </div>
          <div className="soft-card p-5">
            <Skeleton className="mb-4 h-5 w-36" />
            <ChartSkeleton className="h-64" />
          </div>
        </div>
      </div>
    );
  }

  if (error) return <ErrorState error={error} onRetry={reload} title="We couldn't load your dashboard" />;
  if (!data) return null;

  const { overview, statusBreakdown, monthlySpending, recentOrders, recentReviews, unreadNotifications } = data;
  const firstName = user.name?.split(" ")[0] || "friend";
  const sixMonthSpend = (monthlySpending || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const donutData = ORDER_STATUSES.map((status) => ({
    name: ORDER_STATUS_LABELS[status] || status,
    value: Number(statusBreakdown?.[status] || 0),
    color: STATUS_COLORS[status],
  }));
  const activeTotal = (statusBreakdown?.pending || 0) + (statusBreakdown?.confirmed || 0) + (statusBreakdown?.shipped || 0);

  const isPendingSeller = user.role === "seller" && user.sellerStatus === "pending";
  const isApprovedSeller = user.role === "seller" && user.sellerStatus === "approved";

  return (
    <div className="space-y-6">
      {/* Welcome hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-neutral p-6 text-white shadow-xl sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-coral-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" aria-hidden="true" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/85 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Buyer dashboard
            </span>
            <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-[2rem]">
              Assalamu alaikum, {firstName}! <span className="text-amber-300">What are you hunting for today?</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/70">
              This is your personal summary — orders on the way, money spent, saved favourites and the reviews you&apos;ve
              shared with the community.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/listings" className="btn-coral group !px-5 !py-3">
                Browse listings <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <button
                type="button"
                onClick={() => openAssistant()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
              >
                <Sparkles className="h-4 w-4 text-amber-300" /> Ask Bechedaw Assistant
              </button>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 lg:w-64">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight">{activeTotal}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Orders in progress</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight">{unreadNotifications ?? 0}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Unread updates</p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Seller application status banner */}
      {isPendingSeller && (
        <div className="flex flex-col gap-3 rounded-3xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-amber-900">Your seller account is waiting for review</p>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-800/80">
                {user.businessName
                  ? `We're reviewing "${user.businessName}". You'll be notified as soon as an admin makes a decision.`
                  : "Submit your business details and document to complete your seller application."}
              </p>
            </div>
          </div>
          <Link href="/dashboard/user/become-seller" className="btn-brand shrink-0 !bg-amber-600 !px-4 !py-2.5 !shadow-amber-600/25 hover:!bg-amber-700">
            {user.businessName ? "Track application" : "Complete application"} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total orders" value={overview.totalOrders} hint={`${overview.activeOrders} active · ${unreadNotifications || 0} unread updates`} icon={Package} tone="brand" />
        <StatCard label="Total spent" value={formatBDT(overview.totalSpent)} hint={`${overview.totalTransactions} verified payment${overview.totalTransactions === 1 ? "" : "s"}`} icon={Wallet} tone="emerald" />
        <StatCard label="Delivered orders" value={overview.deliveredOrders} hint="Confirmed received by you" icon={Truck} tone="sky" />
        <StatCard label="Wishlist" value={overview.wishlistCount} hint="Items you've saved for later" icon={Heart} tone="coral" />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Panel
          title="Monthly spending"
          description={`You've spent ${formatBDT(sixMonthSpend)} on paid orders in the last 6 months.`}
          icon={TrendingUp}
        >
          <TrendAreaChart
            data={monthlySpending || []}
            series={[{ key: "amount", label: "Amount spent", color: CHART_COLORS.brand }]}
            valueFormatter={(value, mode) => (mode === "axis" ? formatBDT(value, { compact: true }) : formatBDT(value))}
            height={264}
          />
        </Panel>

        <Panel title="Order status" description="Where all of your orders stand right now." icon={ShoppingBag}>
          <DonutChart data={donutData} centerLabel="Orders" valueFormatter={(value) => `${value}`} />
        </Panel>
      </div>

      {/* Recent orders + reviews */}
      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <Panel
          title="Recent orders"
          description="Your latest purchases and their payment status."
          icon={Package}
          action={
            <Link href="/dashboard/user/orders" className="btn-outline-brand !px-3.5 !py-2 text-xs">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
          bodyClassName="!pt-4"
        >
          {recentOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-base-300 px-5 py-10 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-base-content/25" />
              <p className="mt-3 text-sm font-extrabold text-base-content">No orders yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-base-content/55">
                When you buy something, it will show up here with live payment and delivery tracking.
              </p>
              <Link href="/listings" className="btn-brand mt-4 !px-4 !py-2.5 text-xs">
                Start browsing
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/dashboard/user/orders/${order.id}`}
                    className="group flex items-center gap-3 rounded-2xl border border-base-200 bg-base-100 p-3 transition hover:border-brand-600/30 hover:bg-brand-50/30 hover:shadow-sm"
                  >
                    <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-200">
                      <SmartImage src={imageUrl(order.listingSnapshot?.image)} alt={order.listingSnapshot?.title || "Order item"} className="h-full w-full object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-extrabold text-base-content group-hover:text-brand-800">
                        {order.listingSnapshot?.title || "Bechedaw order"}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-base-content/50">
                        #{shortId(order.id)} · {formatDate(order.createdAt)}
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
                        <StatusBadge status={order.paymentStatus} />
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-extrabold text-brand-900">{formatBDT(order.amount)}</span>
                      <ChevronRight className="h-4 w-4 text-base-content/30 transition group-hover:translate-x-0.5 group-hover:text-brand-700" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-5">
          <Panel
            title="Your latest reviews"
            description="Verified feedback you've left for sellers."
            icon={MessageSquareQuote}
            action={
              <Link href="/dashboard/user/reviews" className="text-xs font-bold text-brand-700 underline-offset-2 hover:underline">
                All reviews
              </Link>
            }
          >
            {recentReviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-base-300 px-4 py-6 text-center">
                <p className="text-sm font-bold text-base-content/70">No reviews yet</p>
                <p className="mt-1 text-xs leading-relaxed text-base-content/50">
                  Once an order is delivered and paid, you can rate the seller and share your experience.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {recentReviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-base-200 bg-base-200/20 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <StarRating value={review.rating} size={13} />
                      <span className="text-[11px] text-base-content/45">{timeAgo(review.createdAt)}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-base-content/70 line-clamp-3">{review.comment}</p>
                    <p className="mt-2 truncate text-[11px] font-bold text-base-content/50">
                      {review.listingTitle || "Purchase"} · {review.sellerName || "Seller"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Status meters */}
          <Panel title="Order pipeline" description="A quick breakdown of every order you've placed." icon={Truck}>
            <div className="space-y-3.5">
              {ORDER_STATUSES.map((status) => (
                <BarMeter
                  key={status}
                  label={ORDER_STATUS_LABELS[status]}
                  value={statusBreakdown?.[status] || 0}
                  max={Math.max(1, overview.totalOrders || 0)}
                  tone={STATUS_METERS[status]}
                  hint={`${statusBreakdown?.[status] || 0}`}
                />
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* Seller CTA / safety */}
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        {!isApprovedSeller && (
          <section className="relative overflow-hidden rounded-3xl border border-coral-200 bg-gradient-to-br from-coral-50 via-amber-50 to-brand-50 p-6 sm:p-7">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-coral-500/15 blur-2xl" aria-hidden="true" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-coral-500 text-white shadow-lg shadow-coral-500/30">
                <Store className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-extrabold tracking-tight text-base-content">
                  {isPendingSeller ? "While you wait, keep shopping" : "Got things you no longer use?"}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-base-content/65">
                  {isPendingSeller
                    ? "Your buyer account works as normal. Continue your seller application any time to check what's needed."
                    : "Turn them into cash. Apply to become a verified Bechedaw seller — it's free and takes about five minutes."}
                </p>
              </div>
              <Link href="/dashboard/user/become-seller" className="btn-coral shrink-0 !px-5 !py-3">
                {isPendingSeller ? "View application" : "Become a seller"} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        )}

        <section className={`rounded-3xl border border-base-300/70 bg-base-100 p-6 shadow-[0_8px_30px_rgba(22,48,43,0.05)] ${isApprovedSeller ? "lg:col-span-2" : ""}`}>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h3 className="text-base font-extrabold tracking-tight text-base-content">Shop safely on Bechedaw</h3>
          </div>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {SAFETY_TIPS.map((tip) => (
              <li key={tip} className="flex items-start gap-2 rounded-2xl bg-base-200/40 px-3.5 py-3 text-xs leading-relaxed text-base-content/70">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {tip}
              </li>
            ))}
          </ul>
          {isApprovedSeller && (
            <Link href={dashboardHomeFor({ role: "seller", sellerStatus: "approved" })} className="btn-outline-brand mt-4 !px-4 !py-2.5 text-xs">
              Go to seller dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </section>
      </div>

    </div>
  );
}
