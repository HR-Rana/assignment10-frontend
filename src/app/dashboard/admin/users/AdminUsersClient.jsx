"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  BadgeCheck,
  Ban,
  Eye,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Pagination from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/StatCard";
import EmptyState, { ErrorState } from "@/components/ui/EmptyState";
import { RoleBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { FilterSelect, Panel, SearchInput } from "@/components/dashboard/ui";
import { useAuth } from "@/components/providers/AuthProvider";
import { useDebounced, useFetch } from "@/lib/hooks";
import { ROLE_LABELS } from "@/lib/constants";
import { buildQuery, formatBDT, formatDate, titleCase } from "@/lib/format";

const ROLE_OPTIONS = [
  { value: "", label: "All roles" },
  { value: "user", label: "Buyers" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
];

const SELLER_STATUS_OPTIONS = [
  { value: "", label: "Any seller status" },
  { value: "pending", label: "Seller pending" },
  { value: "approved", label: "Seller approved" },
  { value: "rejected", label: "Seller rejected" },
];

const BANNED_OPTIONS = [
  { value: "", label: "All accounts" },
  { value: "true", label: "Banned only" },
  { value: "false", label: "Active only" },
];

export default function AdminUsersClient() {
  const searchParams = useSearchParams();
  const { authedApi, user: currentUser } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounced(searchInput, 350);
  const [role, setRole] = useState(() => searchParams.get("role") || "");
  const [sellerStatus, setSellerStatus] = useState(() => searchParams.get("sellerStatus") || "");
  const [banned, setBanned] = useState(() => {
    const value = searchParams.get("banned");
    return value === "true" || value === "false" ? value : "";
  });
  const [page, setPage] = useState(1);

  const [action, setAction] = useState(null); // { type: "ban" | "unban" | "promote", target }
  const [working, setWorking] = useState(false);

  const { data, loading, error, reload } = useFetch(
    () =>
      authedApi(
        `/admin/users${buildQuery({
          search: debouncedSearch,
          role,
          sellerStatus,
          banned,
          page,
          limit: 10,
        })}`,
      ),
    [debouncedSearch, role, sellerStatus, banned, page],
  );

  const items = data?.items || [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(searchInput || role || sellerStatus || banned);

  const clearFilters = () => {
    setSearchInput("");
    setRole("");
    setSellerStatus("");
    setBanned("");
    setPage(1);
  };

  const runAction = async () => {
    if (!action) return;
    const { type, target } = action;
    setWorking(true);
    try {
      let res;
      if (type === "promote") {
        res = await authedApi(`/admin/users/${target.id}/promote`, { method: "PATCH" });
      } else {
        res = await authedApi(`/admin/users/${target.id}/ban`, {
          method: "PATCH",
          body: { isBanned: type === "ban" },
        });
      }
      toast.success(res?.message || "Account updated.");
      setAction(null);
      reload();
    } catch (err) {
      toast.error(err?.message || "Could not update this account.");
    } finally {
      setWorking(false);
    }
  };

  const dialogCopy = (() => {
    if (!action) return {};
    const name = action.target.name || action.target.email;
    if (action.type === "ban") {
      return {
        title: "Ban this account?",
        description: `${name} will be signed out and blocked from signing in, buying or selling until you restore access. Their existing listings, orders and reviews are kept intact.`,
        confirmLabel: "Yes, ban account",
        tone: "danger",
      };
    }
    if (action.type === "unban") {
      return {
        title: "Restore this account?",
        description: `${name} will be able to sign in and use Bechedaw again right away. Let them know they can contact support if they have questions.`,
        confirmLabel: "Yes, restore access",
        tone: "brand",
      };
    }
    return {
      title: "Promote to approved seller?",
      description: `${name} will become an approved seller immediately and can start publishing listings without submitting an application. Their seller application (if any) is marked approved and they are notified.`,
      confirmLabel: "Yes, promote to seller",
      tone: "brand",
    };
  })();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin tools"
        title="Manage Users"
        description="Search every buyer, seller and admin account. Ban abusive accounts, restore access or promote trusted buyers straight to approved sellers."
        actions={
          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="btn-outline-brand !px-4 !py-2.5 text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      />

      {/* Filters */}
      <Panel bodyClassName="!py-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_150px_180px_160px]">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-base-content/45">
              Search
            </label>
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Search by name, email or phone…"
              label="Search users"
            />
          </div>
          <FilterSelect
            label="Role"
            value={role}
            onChange={(value) => {
              setRole(value);
              setPage(1);
            }}
            options={ROLE_OPTIONS}
          />
          <FilterSelect
            label="Seller status"
            value={sellerStatus}
            onChange={(value) => {
              setSellerStatus(value);
              setPage(1);
            }}
            options={SELLER_STATUS_OPTIONS}
          />
          <FilterSelect
            label="Account access"
            value={banned}
            onChange={(value) => {
              setBanned(value);
              setPage(1);
            }}
            options={BANNED_OPTIONS}
          />
        </div>
        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-base-200 pt-3 text-xs text-base-content/55">
            <span>Filters are active.</span>
            <button type="button" onClick={clearFilters} className="font-bold text-brand-700 underline underline-offset-2">
              Clear all filters
            </button>
          </div>
        )}
      </Panel>

      {/* Content */}
      {loading && !data ? (
        <TableSkeleton rows={6} cols={6} />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={reload} title="We couldn't load users" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Users}
          title={hasFilters ? "No users match these filters" : "No users found"}
          description={
            hasFilters
              ? "Try a different search term or clear the filters to see every account."
              : "Registered buyers, sellers and admins will show up here."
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
              <span className="font-extrabold text-base-content">{pagination?.total ?? items.length}</span> account
              {(pagination?.total ?? items.length) === 1 ? "" : "s"}
              {role ? ` · ${ROLE_LABELS[role] || role}` : ""}
              {banned === "true" ? " · Banned" : ""}
            </p>
          </div>

          <div className={`table-shell transition-opacity ${loading ? "pointer-events-none opacity-60" : ""}`}>
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Activity</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const isSelf = String(item.id) === String(currentUser?.id);
                  const isAdmin = item.role === "admin";
                  const approvedSeller = item.role === "seller" && item.sellerStatus === "approved";
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar src={item.profileImage} name={item.name} size="sm" />
                          <div className="min-w-0">
                            <Link
                              href={`/dashboard/admin/users/${item.id}`}
                              className="block max-w-[220px] truncate text-sm font-extrabold text-base-content hover:text-brand-800 hover:underline"
                            >
                              {item.name}
                            </Link>
                            <p className="max-w-[220px] truncate text-xs text-base-content/50">{item.email}</p>
                            {item.businessName && (
                              <p className="max-w-[220px] truncate text-[11px] font-semibold text-brand-700">{item.businessName}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex flex-col items-start gap-1">
                          <RoleBadge role={item.role} sellerStatus={item.sellerStatus} />
                          {item.role === "user" && item.sellerStatus === "rejected" && (
                            <span className="text-[10px] font-bold text-rose-600">Seller application rejected</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="space-y-0.5 text-xs text-base-content/60">
                          <p>
                            <span className="font-extrabold text-base-content">{item.ordersCount}</span> order
                            {item.ordersCount === 1 ? "" : "s"} · {formatBDT(item.totalSpent)}
                          </p>
                          <p>
                            <span className="font-extrabold text-base-content">{item.listingsCount}</span> listing
                            {item.listingsCount === 1 ? "" : "s"}
                          </p>
                        </div>
                      </td>
                      <td>
                        {item.isBanned ? (
                          <StatusBadge status="banned" label="Banned" />
                        ) : (
                          <StatusBadge
                            status="approved"
                            label="Active"
                            tone="bg-emerald-50 text-emerald-800 border-emerald-200"
                          />
                        )}
                      </td>
                      <td>
                        <span className="whitespace-nowrap text-xs font-semibold text-base-content/60" title={titleCase(item.role)}>
                          {formatDate(item.createdAt)}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/dashboard/admin/users/${item.id}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-base-300 bg-base-100 px-2.5 text-[11px] font-bold text-base-content/70 transition hover:border-brand-600/40 hover:text-brand-800"
                            title="View account"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </Link>

                          {!isAdmin && !approvedSeller && (
                            <button
                              type="button"
                              onClick={() => setAction({ type: "promote", target: item })}
                              disabled={item.isBanned}
                              title={item.isBanned ? "Unban this account before promoting" : "Promote to approved seller"}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 text-[11px] font-bold text-brand-800 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <BadgeCheck className="h-3.5 w-3.5" /> Promote
                            </button>
                          )}

                          {!isAdmin &&
                            (item.isBanned ? (
                              <button
                                type="button"
                                onClick={() => setAction({ type: "unban", target: item })}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-100"
                              >
                                <RotateCcw className="h-3.5 w-3.5" /> Unban
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setAction({ type: "ban", target: item })}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100"
                              >
                                <Ban className="h-3.5 w-3.5" /> Ban
                              </button>
                            ))}

                          {isAdmin && (
                            <span
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-base-200 bg-base-200/40 px-2.5 text-[11px] font-bold text-base-content/40"
                              title="Admin accounts are protected"
                            >
                              <ShieldAlert className="h-3.5 w-3.5" /> {isSelf ? "You" : "Protected"}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
                Showing {items.length} of {pagination.total} account{pagination.total === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </>
      )}

      {/* Legend */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-start gap-2.5 rounded-2xl border border-base-200 bg-base-100 px-4 py-3 text-xs leading-relaxed text-base-content/60">
          <UserX className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>
            <strong className="text-base-content">Ban</strong> blocks sign-in immediately. Existing orders, reviews and
            listings stay in the system for records and refunds.
          </span>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-base-200 bg-base-100 px-4 py-3 text-xs leading-relaxed text-base-content/60">
          <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
          <span>
            <strong className="text-base-content">Promote</strong> turns a buyer into an approved seller right away —
            useful for sellers you&apos;ve already verified offline.
          </span>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-base-200 bg-base-100 px-4 py-3 text-xs leading-relaxed text-base-content/60">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
          <span>
            <strong className="text-base-content">Admin accounts</strong> can&apos;t be banned or promoted from here, so
            the platform always keeps at least one administrator.
          </span>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(action)}
        title={dialogCopy.title}
        description={dialogCopy.description}
        confirmLabel={working ? "Working…" : dialogCopy.confirmLabel}
        cancelLabel="Cancel"
        tone={dialogCopy.tone}
        loading={working}
        onConfirm={runAction}
        onCancel={() => {
          if (!working) setAction(null);
        }}
      >
        {action && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-base-200 bg-base-200/30 px-3.5 py-3">
            <Avatar src={action.target.profileImage} name={action.target.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-base-content">{action.target.name}</p>
              <p className="truncate text-xs text-base-content/50">{action.target.email}</p>
            </div>
            <div className="ml-auto shrink-0">
              <RoleBadge role={action.target.role} sellerStatus={action.target.sellerStatus} />
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
