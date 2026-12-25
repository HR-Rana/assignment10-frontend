"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Ban,
  CalendarDays,
  CircleCheck,
  CircleX,
  Mail,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  RotateCcw,
  ShieldAlert,
  Star,
  Store,
  Tag,
  UserRound,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import SmartImage from "@/components/ui/SmartImage";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import StarRating from "@/components/ui/StarRating";
import { RoleBadge, StatusBadge, ConditionBadge } from "@/components/ui/StatusBadge";
import { Skeleton, StatCardsSkeleton } from "@/components/ui/Skeleton";
import StatCard from "@/components/ui/StatCard";
import { ErrorState } from "@/components/ui/EmptyState";
import { InfoRow, Panel } from "@/components/dashboard/ui";
import DocView from "@/components/admin/DocView";
import ApplicationDecisionDialog from "@/components/admin/ApplicationDecisionDialog";
import { useAuth } from "@/components/providers/AuthProvider";
import { useFetch } from "@/lib/hooks";
import {
  APPLICATION_STATUS_LABELS,
  LISTING_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  ROLE_LABELS,
} from "@/lib/constants";
import { formatBDT, formatDate, formatDateTime, formatNumber, imageUrl, shortId } from "@/lib/format";

const APP_TONES = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
};

export default function AdminUserDetailPage() {
  const params = useParams();
  const id = params?.id;
  const { authedApi, user: currentUser } = useAuth();
  const { data, loading, error, reload } = useFetch(() => authedApi(`/admin/users/${id}`), [id], {
    enabled: Boolean(id),
  });

  const [accountAction, setAccountAction] = useState(null); // "ban" | "unban" | "promote"
  const [accountWorking, setAccountWorking] = useState(false);
  const [appDecision, setAppDecision] = useState(null); // { decision, application }
  const [appWorking, setAppWorking] = useState(false);

  const orders = data?.orders || [];
  const listings = data?.listings || [];
  const applications = data?.applications || [];
  const reviews = data?.reviews || [];
  const target = data?.user;

  const paidTotal = useMemo(
    () =>
      orders.reduce((sum, order) => {
        const paid = order.paymentStatus === "paid" && !["cancelled", "refunded"].includes(order.status);
        return paid ? sum + Number(order.amount || 0) : sum;
      }, 0),
    [orders],
  );

  if (loading && !data) {
    return (
      <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-4 w-32" />
        <div className="soft-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-56 max-w-full" />
            <Skeleton className="h-4 w-64 max-w-full" />
            <Skeleton className="h-6 w-40 rounded-full" />
          </div>
        </div>
        <StatCardsSkeleton count={4} />
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/admin/users" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to users
        </Link>
        <ErrorState error={error} onRetry={reload} title="We couldn't load this account" />
      </div>
    );
  }

  if (!target) return null;

  const isSelf = String(target.id) === String(currentUser?.id);
  const isAdmin = target.role === "admin";
  const approvedSeller = target.role === "seller" && target.sellerStatus === "approved";
  const canPromote = !isAdmin && !approvedSeller && !target.isBanned;
  const pendingApplication = applications.find((application) => application.status === "pending");

  const runAccountAction = async () => {
    if (!accountAction) return;
    setAccountWorking(true);
    try {
      const res =
        accountAction === "promote"
          ? await authedApi(`/admin/users/${target.id}/promote`, { method: "PATCH" })
          : await authedApi(`/admin/users/${target.id}/ban`, {
              method: "PATCH",
              body: { isBanned: accountAction === "ban" },
            });
      toast.success(res?.message || "Account updated.");
      setAccountAction(null);
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not update this account.");
    } finally {
      setAccountWorking(false);
    }
  };

  const runAppDecision = async (reason) => {
    if (!appDecision) return;
    setAppWorking(true);
    try {
      const { decision, application } = appDecision;
      const res = await authedApi(`/admin/seller-applications/${application.id}`, {
        method: "PATCH",
        body: { status: decision, rejectionReason: decision === "rejected" ? reason : "" },
      });
      toast.success(res?.message || "Application updated.");
      setAppDecision(null);
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not review this application.");
    } finally {
      setAppWorking(false);
    }
  };

  const accountDialog = (() => {
    if (!accountAction) return {};
    const name = target.name || target.email;
    if (accountAction === "ban") {
      return {
        title: "Ban this account?",
        description: `${name} will be signed out and blocked from signing in, buying or selling until you restore access. Existing orders, listings and reviews are kept intact for records and refunds.`,
        confirmLabel: accountWorking ? "Working…" : "Yes, ban account",
        tone: "danger",
      };
    }
    if (accountAction === "unban") {
      return {
        title: "Restore this account?",
        description: `${name} will be able to sign in and use Bechedaw again right away.`,
        confirmLabel: accountWorking ? "Working…" : "Yes, restore access",
        tone: "brand",
      };
    }
    return {
      title: "Promote to approved seller?",
      description: `${name} will become an approved seller immediately and can start publishing listings without submitting an application. Any existing application is marked approved and they are notified.`,
      confirmLabel: accountWorking ? "Working…" : "Yes, promote to seller",
      tone: "brand",
    };
  })();

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/admin/users"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to all users
      </Link>

      {/* Profile header */}
      <section className="relative overflow-hidden rounded-3xl border border-base-300/70 bg-base-100 p-5 shadow-[0_8px_30px_rgba(22,48,43,0.05)] sm:p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-brand-100/70 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar src={target.profileImage} name={target.name} size="xl" ring />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight text-base-content">{target.name}</h1>
                {target.isBanned && <StatusBadge status="banned" label="Banned" />}
                {!target.isBanned && (
                  <StatusBadge status="approved" label="Active" tone="bg-emerald-50 text-emerald-800 border-emerald-200" />
                )}
              </div>
              <p className="mt-1 flex items-center gap-1.5 break-all text-sm text-base-content/60">
                <Mail className="h-3.5 w-3.5 shrink-0" /> {target.email}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <RoleBadge role={target.role} sellerStatus={target.sellerStatus} />
                {target.role === "user" && target.sellerStatus === "rejected" && (
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold leading-none text-rose-700">
                    Seller application rejected
                  </span>
                )}
                {approvedSeller && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-bold leading-none text-brand-800">
                    <BadgeCheck className="h-3 w-3" /> Verified seller
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-base-300 bg-base-200/50 px-2.5 py-1 text-[11px] font-bold leading-none text-base-content/60">
                  <CalendarDays className="h-3 w-3" /> Joined {formatDate(target.createdAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {canPromote && (
              <button
                type="button"
                onClick={() => setAccountAction("promote")}
                className="btn-brand !px-4 !py-2.5 text-xs"
              >
                <BadgeCheck className="h-4 w-4" /> Promote to seller
              </button>
            )}
            {!isAdmin &&
              (target.isBanned ? (
                <button
                  type="button"
                  onClick={() => setAccountAction("unban")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <RotateCcw className="h-4 w-4" /> Unban account
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAccountAction("ban")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                >
                  <Ban className="h-4 w-4" /> Ban account
                </button>
              ))}
            {isAdmin && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2.5 text-xs font-bold text-violet-800">
                <ShieldAlert className="h-4 w-4" /> {isSelf ? "This is your admin account" : "Protected admin account"}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Orders placed"
          value={formatNumber(orders.length)}
          hint={`${orders.filter((order) => order.paymentStatus === "paid").length} paid · latest ${orders.length ? formatDate(orders.length ? orders[0].createdAt : null) : "—"}`}
          icon={Package}
          tone="brand"
        />
        <StatCard
          label="Paid spend"
          value={formatBDT(paidTotal)}
          hint="Paid, non-refunded orders shown below"
          icon={Store}
          tone="emerald"
        />
        <StatCard
          label="Listings"
          value={formatNumber(Math.max(listings.length, target.listingsCount || 0))}
          hint={`${listings.filter((listing) => listing.status === "approved").length} live among recent listings`}
          icon={Tag}
          tone="coral"
        />
        <StatCard
          label="Reviews written"
          value={formatNumber(reviews.length)}
          hint={target.ratingCount ? `${Number(target.ratingAverage).toFixed(1)} average seller rating (${target.ratingCount} reviews)` : "No seller ratings yet"}
          icon={MessageSquareText}
          tone="amber"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Left column */}
        <div className="space-y-5">
          {/* Orders */}
          <Panel
            title="Recent orders"
            description="The latest purchases this account made as a buyer."
            icon={Package}
            action={
              <Link href={`/dashboard/admin/orders?search=${encodeURIComponent(target.email)}`} className="btn-outline-brand !px-3.5 !py-2 text-xs">
                All orders <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
            bodyClassName="!pt-4"
          >
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-base-300 px-5 py-8 text-center text-sm text-base-content/50">
                This account hasn&apos;t placed any orders yet.
              </div>
            ) : (
              <div className="table-shell">
                <table>
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Placed</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <p className="max-w-[220px] truncate text-sm font-extrabold text-base-content">
                            {order.listingSnapshot?.title || "Bechedaw order"}
                          </p>
                          <p className="text-[11px] text-base-content/45">#{shortId(order.id)}</p>
                        </td>
                        <td className="whitespace-nowrap text-sm font-extrabold text-brand-900">{formatBDT(order.amount)}</td>
                        <td>
                          <div className="flex flex-col items-start gap-1">
                            <StatusBadge status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
                            <StatusBadge status={order.paymentStatus} label={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
                          </div>
                        </td>
                        <td className="whitespace-nowrap text-xs text-base-content/55" title={formatDateTime(order.createdAt)}>
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="text-right">
                          <Link
                            href={`/dashboard/admin/orders/${order.id}`}
                            className="text-xs font-bold text-brand-700 hover:underline"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          {/* Listings */}
          {target.role === "seller" || listings.length > 0 ? (
            <Panel
              title="Listings"
              description="Recent listings published by this seller."
              icon={Tag}
              action={
                listings.length > 0 ? (
                  <Link href={`/dashboard/admin/listings?sellerId=${target.id}`} className="btn-outline-brand !px-3.5 !py-2 text-xs">
                    Moderate listings <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : null
              }
              bodyClassName="!pt-4"
            >
              {listings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-base-300 px-5 py-8 text-center text-sm text-base-content/50">
                  This seller hasn&apos;t created any listings yet.
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {listings.map((listing) => (
                    <li
                      key={listing.id}
                      className="flex flex-col gap-3 rounded-2xl border border-base-200 bg-base-100 p-3 sm:flex-row sm:items-center"
                    >
                      <span className="h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-sand-200">
                        <SmartImage src={imageUrl(listing.images)} alt={listing.title} className="h-full w-full object-cover" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-base-content">{listing.title}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-base-content/50">
                          <span className="font-extrabold text-brand-900">{formatBDT(listing.price)}</span>
                          <span>·</span>
                          <span>{formatNumber(listing.views || 0)} views</span>
                          {listing.category?.name && (
                            <>
                              <span>·</span>
                              <span>{listing.category.name}</span>
                            </>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={listing.status} label={LISTING_STATUS_LABELS[listing.status]} />
                          {listing.condition && <ConditionBadge condition={listing.condition} />}
                          {listing.isDeleted && <StatusBadge status="neutral" label="Removed" />}
                          {listing.isFeatured && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold leading-none text-amber-800">
                              <Star className="h-3 w-3" /> Featured
                            </span>
                          )}
                        </div>
                      </div>
                      <Link
                        href={`/dashboard/admin/listings?search=${encodeURIComponent(listing.title)}`}
                        className="shrink-0 self-start text-xs font-bold text-brand-700 hover:underline sm:self-center"
                      >
                        Review
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ) : null}

          {/* Reviews */}
          <Panel
            title="Reviews written"
            description="Feedback this buyer left for sellers after delivered orders."
            icon={Star}
            bodyClassName="!pt-4"
          >
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-base-300 px-5 py-8 text-center text-sm text-base-content/50">
                No reviews written yet.
              </div>
            ) : (
              <ul className="space-y-3">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-base-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-base-content">{review.listingTitle || "Listing"}</p>
                        <p className="mt-0.5 text-[11px] text-base-content/50">Sold by {review.sellerName || "seller"}</p>
                      </div>
                      <StarRating value={review.rating} size={13} showValue />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-base-content/70">{review.comment}</p>
                    <p className="mt-2 text-[11px] text-base-content/40">{formatDateTime(review.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          <Panel title="Contact details" icon={UserRound}>
            <div className="space-y-3">
              <InfoRow label="Email" icon={Mail}>
                <a href={`mailto:${target.email}`} className="hover:text-brand-800 hover:underline">
                  {target.email}
                </a>
              </InfoRow>
              <InfoRow label="Phone" icon={Phone}>
                {target.phone ? (
                  <a href={`tel:${target.phone}`} className="hover:text-brand-800 hover:underline">
                    {target.phone}
                  </a>
                ) : (
                  <span className="font-medium text-base-content/40">Not provided</span>
                )}
              </InfoRow>
              <InfoRow label="Address" icon={MapPin}>
                {target.address || <span className="font-medium text-base-content/40">Not provided</span>}
              </InfoRow>
              <InfoRow label="Account role" icon={ShieldAlert}>
                {ROLE_LABELS[target.role] || target.role}
                {target.sellerStatus ? ` · seller ${target.sellerStatus}` : ""}
              </InfoRow>
            </div>
          </Panel>

          {(target.businessName || target.businessDescription) && (
            <Panel title="Business profile" icon={Store} tone="bg-coral-50 text-coral-600">
              <p className="text-sm font-extrabold text-base-content">{target.businessName}</p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-base-content/65">
                {target.businessDescription}
              </p>
            </Panel>
          )}

          <Panel
            title="Seller applications"
            description="Applications submitted from this account, newest first."
            icon={BadgeCheck}
            tone="bg-amber-50 text-amber-700"
          >
            {applications.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-base-300 px-4 py-6 text-center text-xs text-base-content/50">
                This account has never applied to become a seller.
              </p>
            ) : (
              <ul className="space-y-3">
                {applications.map((application) => (
                  <li key={application.id} className="rounded-2xl border border-base-200 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-base-content">{application.businessName}</p>
                        <p className="mt-0.5 text-[11px] text-base-content/45">
                          Submitted {formatDateTime(application.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none ${
                          APP_TONES[application.status] || APP_TONES.pending
                        }`}
                      >
                        {APPLICATION_STATUS_LABELS[application.status] || application.status}
                      </span>
                    </div>

                    <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-base-content/65">
                      {application.businessDescription}
                    </p>

                    <div className="mt-3">
                      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-base-content/45">
                        Verification document
                      </p>
                      <DocView doc={application.nidOrDocument} size="sm" />
                    </div>

                    {application.status === "rejected" && application.rejectionReason && (
                      <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] leading-relaxed text-rose-800">
                        <strong>Rejection reason:</strong> {application.rejectionReason}
                        {application.reviewedAt ? ` · ${formatDate(application.reviewedAt)}` : ""}
                      </p>
                    )}
                    {application.status === "approved" && application.reviewedAt && (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
                        <CircleCheck className="h-3.5 w-3.5" /> Approved {formatDate(application.reviewedAt)}
                      </p>
                    )}

                    {application.status === "pending" && !target.isBanned && (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-base-200 pt-3">
                        <button
                          type="button"
                          onClick={() => setAppDecision({ decision: "approved", application })}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                        >
                          <CircleCheck className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => setAppDecision({ decision: "rejected", application })}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                        >
                          <CircleX className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {pendingApplication && target.isBanned && (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-900">
                Unban this account before approving their seller application.
              </p>
            )}
          </Panel>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(accountAction)}
        title={accountDialog.title}
        description={accountDialog.description}
        confirmLabel={accountDialog.confirmLabel}
        cancelLabel="Cancel"
        tone={accountDialog.tone}
        loading={accountWorking}
        onConfirm={runAccountAction}
        onCancel={() => {
          if (!accountWorking) setAccountAction(null);
        }}
      />

      <ApplicationDecisionDialog
        open={Boolean(appDecision)}
        decision={appDecision?.decision || null}
        application={appDecision?.application || null}
        applicantName={target.name}
        loading={appWorking}
        onCancel={() => {
          if (!appWorking) setAppDecision(null);
        }}
        onConfirm={runAppDecision}
      />
    </div>
  );
}
