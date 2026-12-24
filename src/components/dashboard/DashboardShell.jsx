"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  BadgeCheck,
  ChartNoAxesColumnIncreasing,
  CirclePlus,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  Settings,
  Shapes,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Tag,
  Truck,
  Users,
  X,
} from "lucide-react";
import Logo from "@/components/ui/Logo";
import Avatar from "@/components/ui/Avatar";
import { RoleBadge } from "@/components/ui/StatusBadge";
import { PageLoading, Spinner } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { DASHBOARD_NAV, ROLE_LABELS, dashboardHomeFor } from "@/lib/constants";
import { useLockBodyScroll } from "@/lib/hooks";
import { openAssistant } from "@/components/assistant/assistantBus";

const ICONS = {
  LayoutDashboard,
  Package,
  Heart,
  Star,
  Store,
  ChartNoAxesColumnIncreasing,
  Tag,
  CirclePlus,
  Truck,
  Users,
  BadgeCheck,
  Shapes,
  CreditCard,
  MessageSquareText,
  Settings,
  ShieldCheck,
  ShoppingBag,
};

const ALL_NAV_ITEMS = [
  ...DASHBOARD_NAV.admin,
  ...DASHBOARD_NAV.seller,
  ...DASHBOARD_NAV.user,
  ...DASHBOARD_NAV.account,
];

const ROUTE_TITLES = [
  { test: /^\/dashboard\/user\/orders\/[^/]+$/, label: "Order Details" },
  { test: /^\/dashboard\/seller\/listings\/[^/]+\/edit$/, label: "Edit Listing" },
  { test: /^\/dashboard\/admin\/orders\/[^/]+$/, label: "Order Details" },
  { test: /^\/dashboard\/admin\/users\/[^/]+$/, label: "User Details" },
];

function resolvePageTitle(pathname) {
  const exact = ALL_NAV_ITEMS.find((item) => item.href === pathname);
  if (exact) return exact.label;
  const override = ROUTE_TITLES.find((item) => item.test.test(pathname));
  if (override) return override.label;
  const prefixed = [...ALL_NAV_ITEMS]
    .filter((item) => item.href !== "/dashboard/profile" && pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return prefixed?.label || "Dashboard";
}

function resolveNavRole(pathname, user, isApprovedSeller) {
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/seller")) return "seller";
  if (pathname.startsWith("/dashboard/profile")) {
    if (user?.role === "admin") return "admin";
    return isApprovedSeller ? "seller" : "user";
  }
  if (pathname === "/dashboard") {
    if (user?.role === "admin") return "admin";
    return isApprovedSeller ? "seller" : "user";
  }
  return "user";
}

function isNavActive(pathname, href) {
  if (pathname === href) return true;
  if (!pathname.startsWith(`${href}/`)) return false;
  // "My Listings" should not light up on the dedicated "Add Listing" page.
  if (href === "/dashboard/seller/listings" && pathname === "/dashboard/seller/listings/new") return false;
  return true;
}

const GROUP_LABELS = {
  admin: "Admin tools",
  seller: "Seller workspace",
  user: "My Bechedaw",
};

function SidebarContent({ user, navRole, pathname, switchLinks, onNavigate, onSignOut, signingOut }) {
  const mainItems = DASHBOARD_NAV[navRole] || DASHBOARD_NAV.user;
  const accountItems = DASHBOARD_NAV.account;

  const renderLink = (item) => {
    const Icon = ICONS[item.icon] || LayoutDashboard;
    const active = isNavActive(pathname, item.href);
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={onNavigate}
          aria-current={active ? "page" : undefined}
          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
            active
              ? "bg-brand-700 text-white shadow-lg shadow-brand-700/25"
              : "text-base-content/70 hover:bg-base-200/70 hover:text-base-content"
          }`}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
        </Link>
      </li>
    );
  };

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Identity card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-neutral p-4 text-white">
        <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-coral-500/25 blur-2xl" aria-hidden="true" />
        <div className="relative flex items-center gap-3">
          <Avatar src={user.profileImage} name={user.name} size="md" ring />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold leading-tight">{user.name}</p>
            <p className="truncate text-[11px] text-white/60">{user.email}</p>
          </div>
        </div>
        <div className="relative mt-3 flex flex-wrap items-center gap-1.5">
          <RoleBadge role={user.role} sellerStatus={user.sellerStatus} />
          {user.role === "seller" && user.sellerStatus !== "approved" && (
            <span className="rounded-full border border-amber-200/40 bg-amber-300/20 px-2 py-0.5 text-[10px] font-bold text-amber-100">
              Awaiting approval
            </span>
          )}
        </div>
      </div>

      {/* Main navigation */}
      <nav aria-label="Dashboard" className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        <p className="px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/40">
          {GROUP_LABELS[navRole] || "Dashboard"}
        </p>
        <ul className="space-y-1">{mainItems.map(renderLink)}</ul>

        <p className="mt-5 px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/40">
          Account
        </p>
        <ul className="space-y-1">{accountItems.map(renderLink)}</ul>

        {switchLinks.length > 0 && (
          <>
            <p className="mt-5 px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/40">
              Switch view
            </p>
            <ul className="space-y-1">
              {switchLinks.map((item) => {
                const Icon = ICONS[item.icon] || LayoutDashboard;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className="flex items-center gap-2.5 rounded-xl border border-dashed border-base-300 px-3 py-2.5 text-sm font-semibold text-base-content/65 transition hover:border-brand-600/40 hover:bg-brand-50/60 hover:text-brand-800"
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </nav>

      {/* Footer actions */}
      <div className="space-y-1 border-t border-base-200 pt-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/65 transition hover:bg-base-200/70 hover:text-base-content"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to marketplace
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
        >
          {signingOut ? <Spinner /> : <LogOut className="h-4 w-4" aria-hidden="true" />} Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, isApprovedSeller, signOut } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useLockBodyScroll(mobileOpen);

  // Close the mobile drawer on route change and on Escape.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isAdminArea = pathname.startsWith("/dashboard/admin");
  const isSellerArea = pathname.startsWith("/dashboard/seller");
  const isRoot = pathname === "/dashboard";

  // Role guard: redirect unauthenticated visitors to login and wrong-role visitors to /unauthorized.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      const next = `${pathname}${typeof window !== "undefined" ? window.location.search : ""}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    if (isRoot) {
      router.replace(dashboardHomeFor(user));
      return;
    }
    if (isAdminArea && user.role !== "admin") {
      router.replace("/unauthorized?reason=role");
      return;
    }
    if (isSellerArea && !isApprovedSeller) {
      router.replace(user.role === "seller" ? "/unauthorized?reason=seller" : "/unauthorized?reason=role");
    }
  }, [loading, user, pathname, isRoot, isAdminArea, isSellerArea, isApprovedSeller, router]);

  const authorized = Boolean(
    !loading && user && !isRoot && (!isAdminArea || user.role === "admin") && (!isSellerArea || isApprovedSeller),
  );

  const navRole = resolveNavRole(pathname, user, isApprovedSeller);
  const pageTitle = resolvePageTitle(pathname);

  const switchLinks = useMemo(() => {
    if (!user) return [];
    const links = [];
    if (user.role === "admin" && navRole !== "admin") {
      links.push({ href: "/dashboard/admin", label: "Admin dashboard", icon: "ShieldCheck" });
    }
    if (isApprovedSeller && navRole !== "seller") {
      links.push({ href: "/dashboard/seller", label: "Seller dashboard", icon: "ChartNoAxesColumnIncreasing" });
    }
    if (navRole !== "user") {
      links.push({ href: "/dashboard/user", label: "Buyer dashboard", icon: "ShoppingBag" });
    }
    return links;
  }, [user, navRole, isApprovedSeller]);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    setMobileOpen(false);
    toast.success("You have been logged out. See you soon!");
    router.push("/");
  };

  /* ------------------------- Loading / redirecting ------------------------- */

  if (loading || !authorized) {
    return (
      <div className="container-page py-10">
        {loading || user ? (
          <PageLoading label={user ? "Checking your access…" : "Redirecting to login…"} />
        ) : (
          <PageLoading label="Redirecting to login…" />
        )}
      </div>
    );
  }

  const areaLabel =
    navRole === "admin" ? "Admin panel" : navRole === "seller" ? "Seller workspace" : "Buyer dashboard";

  return (
    <div className="container-page py-6 lg:py-8">
      <div className="grid gap-6 lg:grid-cols-[264px_minmax(0,1fr)]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-hidden rounded-3xl border border-base-300/70 bg-base-100 p-3.5 shadow-[0_10px_40px_rgba(22,48,43,0.06)]">
            <SidebarContent
              user={user}
              navRole={navRole}
              pathname={pathname}
              switchLinks={switchLinks}
              onSignOut={handleSignOut}
              signingOut={signingOut}
            />
          </div>
        </aside>

        {/* Main column */}
        <div className="min-w-0">
          <header className="no-print flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-base-300/70 bg-base-100/90 px-4 py-3 shadow-[0_8px_30px_rgba(22,48,43,0.05)] backdrop-blur sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open dashboard menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-base-300 bg-base-100 text-base-content/75 transition hover:bg-base-200 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-700">{areaLabel}</p>
                <p className="truncate text-base font-extrabold tracking-tight text-base-content sm:text-lg">{pageTitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAssistant()}
                className="hidden items-center gap-1.5 rounded-full border border-brand-700/15 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100 sm:inline-flex"
              >
                <Sparkles className="h-3.5 w-3.5 text-coral-500" /> Ask Assistant
              </button>
              <Link
                href="/dashboard/profile"
                className="flex items-center gap-2 rounded-full border border-base-300/80 bg-base-100 py-1 pl-1 pr-3 transition hover:border-brand-600/40 hover:bg-brand-50/50"
                title="Profile settings"
              >
                <Avatar src={user.profileImage} name={user.name} size="sm" />
                <span className="hidden text-left sm:block">
                  <span className="block max-w-28 truncate text-xs font-extrabold text-base-content">{user.name}</span>
                  <span className="block text-[10px] font-semibold text-base-content/50">{ROLE_LABELS[user.role] || "Member"}</span>
                </span>
              </Link>
            </div>
          </header>

          <main className="mt-6 pb-6">{children}</main>

          {/* Compact brand footer inside the dashboard */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-base-200 pt-4 text-[11px] text-base-content/45">
            <span className="inline-flex items-center gap-1.5">
              <Logo hideText markClass="h-5 w-5" />
              Bechedaw.com · {areaLabel}
            </span>
            <Link href="/" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
              Visit the marketplace
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[110] lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <div className="absolute inset-0 bg-neutral/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="animate-fade-up absolute inset-y-0 left-0 flex w-[min(88vw,20rem)] flex-col overflow-hidden border-r border-base-300 bg-base-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-base-200 px-4 py-3">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close dashboard menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-base-content/60 transition hover:bg-base-200 hover:text-base-content"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
              <SidebarContent
                user={user}
                navRole={navRole}
                pathname={pathname}
                switchLinks={switchLinks}
                onNavigate={() => setMobileOpen(false)}
                onSignOut={handleSignOut}
                signingOut={signingOut}
              />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
