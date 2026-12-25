"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  ChartNoAxesColumnIncreasing,
  CircleAlert,
  CircleDollarSign,
  CreditCard,
  Eye,
  Package,
  ShieldCheck,
  Shapes,
  Sparkles,
  Tag,
  TrendingUp,
  Users,
} from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import { ChartSkeleton, Skeleton, StatCardsSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/EmptyState";
import { BarMeter, Panel } from "@/components/dashboard/ui";
import { CHART_COLORS, DonutChart, GroupedBarChart, TrendAreaChart } from "@/components/charts/Charts";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import {
  LISTING_STATUS_LABELS,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
} from "@/lib/constants";
import { formatBDT, formatNumber } from "@/lib/format";

const ORDER_COLORS = {
  pending: CHART_COLORS.amber,
  confirmed: CHART_COLORS.sky,
  shipped: CHART_COLORS.indigo,
  delivered: CHART_COLORS.emerald,
  cancelled: CHART_COLORS.slate,
  refunded: CHART_COLORS.violet,
};

const LISTING_STATUS_META = [
  { key: "approved", tone: "emerald" },
  { key: "pending", tone: "amber" },
  { key: "sold", tone: "slate" },
  { key: "rejected", tone: "rose" },
];

const QUICK_ACTIONS = [
  {
    href: "/dashboard/admin/sellers",
    title: "Review seller applications",
    description: "Approve or reject pending sellers and check documents.",
    icon: BadgeCheck,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    href: "/dashboard/admin/listings",
    title: "Moderate listings",
    description: "Approve, reject or feature listings before they go live.",
    icon: Tag,
    tone: "bg-brand-50 text-brand-700",
  },
  {
    href: "/dashboard/admin/users",
    title: "Manage users",
    description: "Search accounts, ban or restore, and promote sellers.",
    icon: Users,
    tone: "bg-sky-50 text-sky-700",
  },
  {
    href: "/dashboard/admin/categories",
    title: "Categories",
    description: "Create, edit and deactivate marketplace categories.",
    icon: Shapes,
    tone: "bg-violet-50 text-violet-700",
  },
  {
    href: "/dashboard/admin/orders",
    title: "Orders & refunds",
    description: "Investigate orders and process refunds for paid orders.",
    icon: Package,
    tone: "bg-coral-50 text-coral-600",
  },
  {
    href: "/dashboard/admin/transactions",
    title: "Transactions",
    description: "Reconcile every payment attempt across gateways.",
    icon: CreditCard,
    tone: "bg-emerald-50 text-emerald-700",
  },
];

export default function AdminDashboardPage() {
  const { authedApi } = useAuth();
  const { data, loading, error, reload } = useFetch(() => authedApi("/dashboard/admin"), []);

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

  if (error && !data) return <ErrorState error={error} onRetry={reload} title="We couldn't load the admin dashboard" />;
  if (!data) return null;

  const { users, listings, orders, payments, applications, popularCategories, trends } = data;

  const queue = [
    applications.pending > 0 && {
      label: `${applications.pending} seller application${applications.pending === 1 ? "" : "s"} waiting`,
      href: "/dashboard/admin/sellers",
      tone: "border-amber-300/40 bg-amber-300/15 text-amber-100",
    },
    listings.pending > 0 && {
      label: `${listings.pending} listing${listings.pending === 1 ? "" : "s"} pending review`,
      href: "/dashboard/admin/listings?status=pending",
      tone: "border-amber-300/40 bg-amber-300/15 text-amber-100",
    },
    orders.refundedOrders > 0 && {
      label: `${orders.refundedOrders} refunded order${orders.refundedOrders === 1 ? "" : "s"}`,
      href: "/dashboard/admin/orders?paymentStatus=refunded",
      tone: "border-violet-300/40 bg-violet-300/15 text-violet-100",
    },
    users.bannedUsers > 0 && {
      label: `${users.bannedUsers} banned account${users.bannedUsers === 1 ? "" : "s"}`,
      href: "/dashboard/admin/users?banned=true",
      tone: "border-rose-300/40 bg-rose-300/15 text-rose-100",
    },
  ].filter(Boolean);

  const orderDonut = ORDER_STATUSES.map((status) => ({
    name: ORDER_STATUS_LABELS[status] || status,
    value: Number(orders.byStatus?.[status] || 0),
    color: ORDER_COLORS[status],
  }));

  const activityTrend = (trends.months || []).map((month, index) => ({
    month,
    listings: Number(trends.listings?.[index]?.count || 0),
    users: Number(trends.users?.[index]?.count || 0),
  }));

  const listingTotal = Object.values(listings.byStatus || {}).reduce((sum, value) => sum + Number(value || 0), 0);
  const maxCategoryCount = Math.max(1, ...(popularCategories || []).map((item) => Number(item.count || 0)));
  const sixMonthRevenue = (trends.revenue || []).reduce((sum, item) => sum + Number(item.revenue || 0), 0);
  const paymentTotal = Math.max(1, Number(payments.totalTransactions || 0));
  const failedRatio = Math.round((Number(payments.failedTransactions || 0) / paymentTotal) * 100);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral via-brand-900 to-brand-800 p-6 text-white shadow-xl sm:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-coral-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-20" aria-hidden="true" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/85 backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" /> Admin command centre
            </span>
            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-[2rem]">
              Bechedaw <span className="text-amber-300">marketplace pulse</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
              Every number on this page is computed live with MongoDB aggregation pipelines — users, listings, orders,
              payments and seller applications across the whole platform.
            </p>

            {queue.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {queue.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur transition hover:brightness-110 ${item.tone}`}
                  >
                    <CircleAlert className="h-3.5 w-3.5" /> {item.label}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/dashboard/admin/sellers" className="btn-coral !px-5 !py-3">
                <BadgeCheck className="h-4 w-4" /> Review applications
                {applications.pending > 0 && (
                  <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px] font-extrabold">{applications.pending}</span>
                )}
              </Link>
              <Link
                href="/dashboard/admin/listings?status=pending"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
              >
                <Tag className="h-4 w-4" /> Pending listings
                {listings.pending > 0 && (
                  <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-extrabold">{listings.pending}</span>
                )}
              </Link>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 lg:w-72">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight">{formatNumber(listings.totalViews)}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Listing views</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight">{formatNumber(listings.active)}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Live listings</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight">{formatNumber(users.approvedSellers)}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Approved sellers</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
              <p className="text-2xl font-extrabold tracking-tight">{formatNumber(orders.activeOrders)}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-white/65">Active orders</p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Marketplace revenue"
          value={formatBDT(orders.totalRevenue)}
          hint={`${formatBDT(payments.collected)} collected via gateway · ${orders.refundedOrders} refunded`}
          icon={CircleDollarSign}
          tone="emerald"
        />
        <StatCard
          label="Total users"
          value={formatNumber(users.totalUsers)}
          hint={`${users.buyers} buyers · ${users.totalSellers} sellers · ${users.adminCount} admins`}
          icon={Users}
          tone="sky"
        />
        <StatCard
          label="Orders placed"
          value={formatNumber(orders.totalOrders)}
          hint={`${orders.paidOrders} paid · ${orders.activeOrders} in progress · ${orders.refundedOrders} refunded`}
          icon={Package}
          tone="brand"
        />
        <StatCard
          label="Listings"
          value={formatNumber(listings.total)}
          hint={`${listings.active} live · ${listings.pending} pending · ${listings.featured} featured`}
          icon={Tag}
          tone="coral"
        />
      </div>

      {/* Revenue + order status */}
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Panel
          title="Revenue trend"
          description={`${formatBDT(sixMonthRevenue)} in non-refunded, paid orders over the last 6 months.`}
          icon={TrendingUp}
        >
          <TrendAreaChart
            data={trends.revenue || []}
            series={[{ key: "revenue", label: "Revenue", color: CHART_COLORS.brand }]}
            valueFormatter={(value, mode) => (mode === "axis" ? formatBDT(value, { compact: true }) : formatBDT(value))}
            height={268}
          />
        </Panel>

        <Panel title="Orders by status" description="Where every order on the platform stands right now." icon={Package}>
          <DonutChart data={orderDonut} centerLabel="Orders" valueFormatter={(value) => `${value}`} />
        </Panel>
      </div>

      {/* Growth charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="New listings vs new users" description="Monthly signups and listings created in the last 6 months." icon={ChartNoAxesColumnIncreasing}>
          <GroupedBarChart
            data={activityTrend}
            series={[
              { key: "listings", label: "Listings", color: CHART_COLORS.coral },
              { key: "users", label: "New users", color: CHART_COLORS.brand },
            ]}
            valueFormatter={(value) => formatNumber(value)}
            height={248}
          />
        </Panel>

        <Panel title="Seller application decisions" description="Approved vs rejected applications by review month." icon={BadgeCheck}>
          <GroupedBarChart
            data={trends.applications || []}
            series={[
              { key: "approved", label: "Approved", color: CHART_COLORS.emerald },
              { key: "rejected", label: "Rejected", color: CHART_COLORS.rose },
            ]}
            valueFormatter={(value) => formatNumber(value)}
            height={248}
          />
        </Panel>
      </div>

      {/* Breakdowns */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Listings by status */}
        <Panel title="Listings by status" description="Moderation health of the catalogue." icon={Tag}>
          <div className="space-y-3.5">
            {LISTING_STATUS_META.map(({ key, tone }) => (
              <BarMeter
                key={key}
                label={LISTING_STATUS_LABELS[key]}
                value={listings.byStatus?.[key] || 0}
                max={Math.max(1, listingTotal)}
                tone={tone}
                hint={`${listings.byStatus?.[key] || 0}`}
              />
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-amber-50 px-3.5 py-3">
              <p className="text-lg font-extrabold text-amber-800">{listings.featured}</p>
              <p className="text-[11px] font-semibold text-amber-800/70">Featured on homepage</p>
            </div>
            <div className="rounded-2xl bg-brand-50 px-3.5 py-3">
              <p className="text-lg font-extrabold text-brand-900">{formatNumber(listings.totalViews)}</p>
              <p className="text-[11px] font-semibold text-brand-800/70">Total views</p>
            </div>
          </div>
          <Link href="/dashboard/admin/listings?status=pending" className="btn-outline-brand mt-5 w-full !px-4 !py-2.5 text-xs">
            Open moderation queue <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Panel>

        {/* Popular categories */}
        <Panel title="Popular categories" description="Live listings per category across the marketplace." icon={Shapes}>
          {popularCategories?.length ? (
            <div className="space-y-3.5">
              {popularCategories.map((category) => (
                <BarMeter
                  key={String(category.categoryId)}
                  label={category.name}
                  value={category.count}
                  max={maxCategoryCount}
                  tone="brand"
                  hint={`${category.count}`}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-base-300 px-5 py-8 text-center">
              <Shapes className="mx-auto h-7 w-7 text-base-content/25" />
              <p className="mt-2 text-sm font-bold text-base-content/60">No live listings yet</p>
              <p className="mt-1 text-xs text-base-content/45">Category distribution will appear as sellers publish listings.</p>
            </div>
          )}
          <Link href="/dashboard/admin/categories" className="btn-outline-brand mt-5 w-full !px-4 !py-2.5 text-xs">
            Manage categories <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Panel>

        {/* Payment health */}
        <Panel title="Payment health" description="Every payment attempt recorded by the gateway layer." icon={CreditCard}>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-emerald-50 px-3.5 py-3">
              <p className="text-lg font-extrabold text-emerald-800">{payments.paidTransactions}</p>
              <p className="text-[11px] font-semibold text-emerald-800/70">Successful payments</p>
            </div>
            <div className="rounded-2xl bg-rose-50 px-3.5 py-3">
              <p className="text-lg font-extrabold text-rose-800">{payments.failedTransactions}</p>
              <p className="text-[11px] font-semibold text-rose-800/70">Failed attempts</p>
            </div>
            <div className="rounded-2xl bg-violet-50 px-3.5 py-3">
              <p className="text-lg font-extrabold text-violet-800">{payments.refundedTransactions}</p>
              <p className="text-[11px] font-semibold text-violet-800/70">Refunded</p>
            </div>
            <div className="rounded-2xl bg-brand-50 px-3.5 py-3">
              <p className="text-lg font-extrabold text-brand-900">{formatBDT(payments.collected, { compact: true })}</p>
              <p className="text-[11px] font-semibold text-brand-800/70">Collected (paid)</p>
            </div>
          </div>
          <div className="mt-4">
            <BarMeter
              label="Failed attempt rate"
              value={failedRatio}
              max={100}
              tone="rose"
              hint={`${failedRatio}% of ${payments.totalTransactions} attempt${payments.totalTransactions === 1 ? "" : "s"}`}
            />
          </div>
          <Link href="/dashboard/admin/transactions" className="btn-outline-brand mt-5 w-full !px-4 !py-2.5 text-xs">
            View all transactions <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Panel>
      </div>

      {/* Quick actions */}
      <Panel
        title="Admin shortcuts"
        description="Jump straight to the moderation tools you need most."
        icon={Sparkles}
        tone="bg-amber-50 text-amber-700"
        bodyClassName="!pt-4"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group flex items-start gap-3 rounded-2xl border border-base-200 bg-base-100 p-4 transition hover:-translate-y-0.5 hover:border-brand-600/30 hover:bg-brand-50/30 hover:shadow-md"
              >
                <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${action.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-sm font-extrabold text-base-content">
                    {action.title}
                    <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-base-content/55">{action.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </Panel>

      {/* Footer note */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-base-300/70 bg-base-100 px-5 py-4 text-xs text-base-content/55">
        <span className="inline-flex items-center gap-2 font-bold text-base-content/70">
          <ShieldCheck className="h-4 w-4 text-brand-700" /> All moderation actions notify the affected users.
        </span>
        <span>
          Need analytics detail?{" "}
          <Link href="/dashboard/admin/orders" className="font-bold text-brand-700 underline underline-offset-2">
            Browse orders
          </Link>{" "}
          or{" "}
          <Link href="/dashboard/admin/reviews" className="font-bold text-brand-700 underline underline-offset-2">
            moderate reviews
          </Link>
          .
        </span>
      </div>
    </div>
  );
}
