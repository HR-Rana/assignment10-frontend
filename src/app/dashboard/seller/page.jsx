"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ChartNoAxesColumnIncreasing,
  ChevronRight,
  CircleDollarSign,
  Clock,
  Eye,
  Package,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Store,
  Tag,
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
import { BarMeter, Panel } from "@/components/dashboard/ui";
import { CHART_COLORS, DonutChart, TrendAreaChart } from "@/components/charts/Charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import { openAssistant } from "@/components/assistant/assistantBus";
import {
  LISTING_STATUS_LABELS,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/lib/constants";
import { formatBDT, formatDate, formatNumber, imageUrl, shortId, timeAgo } from "@/lib/format";

const ORDER_COLORS = {
  pending: CHART_COLORS.amber,
  confirmed: CHART_COLORS.sky,
  shipped: CHART_COLORS.indigo,
  delivered: CHART_COLORS.emerald,
  cancelled: CHART_COLORS.slate,
  refunded: CHART_COLORS.violet,
};

const LISTING_STATUSES = [
  { key: "approved", tone: "emerald" },
  { key: "pending", tone: "amber" },
  { key: "sold", tone: "slate" },
  { key: "rejected", tone: "rose" },
];

export default function SellerDashboardPage() {
  const { user, authedApi } = useAuth();
  const { data, loading, error, reload } = useFetch(() => authedApi("/dashboard/seller"), []);

  if (loading && !data) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="soft-card space-y-3 p-6 sm:p-8">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-80 max-w-full" />
          <Skeleton className="h-4 w-full max-w-lg" />
        </div>
        <StatCardsSkeleton count={4} />
        <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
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

  if (error && !data) return <ErrorState error={error} onRetry={reload} title="We couldn't load your seller dashboard" />;
  if (!data) return null;

  const { overview, listingStatusBreakdown, orderStatusBreakdown, monthlySales, topListings, recentOrders } = data;
  const businessName = overview.businessName || user.businessName || "Your shop";
  const sixMonthRevenue = (monthlySales || []).reduce((sum, item) => sum + Number(item.revenue || 0), 0);
  const listingTotal = ["pending", "approved", "rejected", "sold"].reduce(
    (sum, key) => sum + Number(listingStatusBreakdown?.[key] || 0),
    0,
  );

  const donutData = ORDER_STATUSES.map((status) => ({
    name: ORDER_STATUS_LABELS[status] || status,
    value: Number(orderStatusBreakdown?.[status] || 0),
    color: ORDER_COLORS[status],
  }));

  return (
    <div className="space-y-6">
      {/* Hero */}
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
              <Store className="h-3.5 w-3.5 text-amber-300" /> Seller workspace
            </span>
            <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-[2rem]">
              {businessName} <span className="text-amber-300">at a glance</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/70">
              Track your listings, revenue and incoming orders. New listings and edits go live after a quick admin
              review — you&apos;ll be notified the moment there&apos;s a decision.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 font-bold backdrop-blur">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                {Number(overview.ratingAverage || 0) > 0
                  ? `${Number(overview.ratingAverage).toFixed(1)} rating · ${overview.ratingCount} review${overview.ratingCount === 1 ? "" : "s"}`
                  : "New seller · no reviews yet"}
              </span>
              {overview.pendingShipments > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/15 px-3 py-1.5 font-bold text-amber-100 backdrop-blur">
                  <Truck className="h-3.5 w-3.5" /> {overview.pendingShipments} order{overview.pendingShipments === 1 ? "" : "s"} to ship
                </span>
              )}
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/dashboard/seller/listings/new" className="btn-coral group !px-5 !py-3">
                <Plus className="h-4 w-4" /> Add new listing
              </Link>
              <Link
                href="/dashboard/seller/orders"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
              >
                <Truck className="h-4 w-4" /> Manage sales
              </Link>
              <button
                type="button"
                onClick={() => openAssistant()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
              >
                <Sparkles className="h-4 w-4 text-amber-300" /> Ask Assistant
              </button>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 lg:w-64">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight">{formatNumber(overview.totalViews)}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Total listing views</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight">{overview.totalOrders}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Orders received</p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatBDT(overview.totalRevenue)}
          hint={`${formatBDT(sixMonthRevenue)} in the last 6 months`}
          icon={CircleDollarSign}
          tone="emerald"
        />
        <StatCard
          label="Orders & shipments"
          value={overview.totalOrders}
          hint={`${overview.paidOrders} paid · ${overview.pendingShipments} waiting to ship`}
          icon={Truck}
          tone="sky"
        />
        <StatCard
          label="Live listings"
          value={overview.activeListings}
          hint={`${overview.pendingListings} pending review · ${overview.soldListings} sold`}
          icon={Tag}
          tone="brand"
        />
        <StatCard
          label="Listing views"
          value={formatNumber(overview.totalViews)}
          hint={`${overview.featuredListings} featured listing${overview.featuredListings === 1 ? "" : "s"}`}
          icon={Eye}
          tone="coral"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Panel
          title="Monthly sales"
          description={`${formatBDT(sixMonthRevenue)} in paid orders over the last 6 months.`}
          icon={TrendingUp}
        >
          <TrendAreaChart
            data={monthlySales || []}
            series={[{ key: "revenue", label: "Revenue", color: CHART_COLORS.brand }]}
            valueFormatter={(value, mode) => (mode === "axis" ? formatBDT(value, { compact: true }) : formatBDT(value))}
            height={264}
          />
        </Panel>

        <Panel title="Sales pipeline" description="Every order you've received by status." icon={Package}>
          <DonutChart data={donutData} centerLabel="Orders" valueFormatter={(value) => `${value}`} />
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.3fr]">
        {/* Listing health */}
        <Panel title="Listing health" description="A snapshot of all your listings by moderation status." icon={Tag}>
          <div className="space-y-3.5">
            {LISTING_STATUSES.map(({ key, tone }) => (
              <BarMeter
                key={key}
                label={LISTING_STATUS_LABELS[key]}
                value={listingStatusBreakdown?.[key] || 0}
                max={Math.max(1, listingTotal)}
                tone={tone}
                hint={`${listingStatusBreakdown?.[key] || 0}`}
              />
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-brand-50 px-3.5 py-3">
              <p className="text-lg font-extrabold text-brand-900">{overview.totalPurchases}</p>
              <p className="text-[11px] font-semibold text-brand-800/70">Orders you&apos;ve bought</p>
            </div>
            <div className="rounded-2xl bg-coral-50 px-3.5 py-3">
              <p className="text-lg font-extrabold text-coral-700">{formatBDT(overview.totalSpent)}</p>
              <p className="text-[11px] font-semibold text-coral-700/70">Spent as a buyer</p>
            </div>
          </div>

          {overview.rejectedListings > 0 && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-relaxed text-rose-800">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {overview.rejectedListings} listing{overview.rejectedListings === 1 ? " needs" : "s need"} changes before
                going live.{" "}
                <Link href="/dashboard/seller/listings" className="font-bold underline">
                  Review them
                </Link>
              </p>
            </div>
          )}

          <Link href="/dashboard/seller/listings" className="btn-outline-brand mt-5 w-full !px-4 !py-2.5 text-xs">
            Manage all listings <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Panel>

        {/* Top listings */}
        <Panel
          title="Top performing listings"
          description="Your most viewed listings right now."
          icon={ChartNoAxesColumnIncreasing}
          action={
            <Link href="/dashboard/seller/listings/new" className="btn-outline-brand !px-3.5 !py-2 text-xs">
              <Plus className="h-3.5 w-3.5" /> New
            </Link>
          }
          bodyClassName="!pt-4"
        >
          {topListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-base-300 px-5 py-10 text-center">
              <Tag className="mx-auto h-8 w-8 text-base-content/25" />
              <p className="mt-3 text-sm font-extrabold text-base-content">No listings yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-base-content/55">
                Publish your first listing — once an admin approves it, it will show up here with views and performance.
              </p>
              <Link href="/dashboard/seller/listings/new" className="btn-brand mt-4 !px-4 !py-2.5 text-xs">
                <Plus className="h-3.5 w-3.5" /> Create your first listing
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {topListings.map((listing) => (
                <li key={listing.id}>
                  <div className="group flex items-center gap-3 rounded-2xl border border-base-200 bg-base-100 p-3 transition hover:border-brand-600/30 hover:bg-brand-50/30">
                    <span className="h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-200">
                      <SmartImage src={imageUrl(listing.image)} alt={listing.title} className="h-full w-full object-cover" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-base-content">{listing.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-base-content/50">
                        <span className="font-extrabold text-brand-900">{formatBDT(listing.price)}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3 w-3" /> {formatNumber(listing.views)} view{listing.views === 1 ? "" : "s"}
                        </span>
                        <StatusBadge status={listing.status} label={LISTING_STATUS_LABELS[listing.status]} className="!px-2 !py-0.5 !text-[10px]" />
                      </div>
                    </div>
                    <Link
                      href={`/dashboard/seller/listings/${listing.id}/edit`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-base-300 bg-base-100 text-base-content/60 transition hover:border-brand-600/40 hover:text-brand-800"
                      title="Edit listing"
                      aria-label={`Edit ${listing.title}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {/* Recent orders */}
      <Panel
        title="Recent orders"
        description="The latest purchases buyers have made from your shop."
        icon={Truck}
        action={
          <Link href="/dashboard/seller/orders" className="btn-outline-brand !px-3.5 !py-2 text-xs">
            View all sales <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
        bodyClassName="!pt-4"
      >
        {recentOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-base-300 px-5 py-10 text-center">
            <Wallet className="mx-auto h-8 w-8 text-base-content/25" />
            <p className="mt-3 text-sm font-extrabold text-base-content">No orders yet</p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-base-content/55">
              When a buyer completes checkout for one of your listings, their order will appear here so you can ship it.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {recentOrders.map((order) => (
              <li key={order.id} className="flex flex-col gap-3 rounded-2xl border border-base-200 bg-base-100 p-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-200">
                    <SmartImage
                      src={imageUrl(order.listingSnapshot?.image)}
                      alt={order.listingSnapshot?.title || "Order item"}
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-base-content">
                      {order.listingSnapshot?.title || "Bechedaw order"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-base-content/50">
                      #{shortId(order.id)} · {order.buyerName || "Buyer"} · {formatDate(order.createdAt)} ({timeAgo(order.createdAt)})
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
                      <StatusBadge status={order.paymentStatus} label={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-base-200 pt-2.5 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <span className="text-sm font-extrabold text-brand-900">{formatBDT(order.amount)}</span>
                  <Link
                    href="/dashboard/seller/orders"
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                  >
                    Manage <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* Rating summary for mobile emphasis */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-base-300/70 bg-base-100 px-5 py-4 text-xs text-base-content/55">
        <span className="inline-flex items-center gap-2 font-bold text-base-content/70">
          <StarRating value={overview.ratingAverage} count={overview.ratingCount} size={13} showValue /> Seller rating
        </span>
        <span>
          Shipped promptly? Buyers can review after delivery — see all feedback in{" "}
          <Link href="/dashboard/profile" className="font-bold text-brand-700 underline underline-offset-2">
            your profile
          </Link>
          .
        </span>
      </div>
    </div>
  );
}
