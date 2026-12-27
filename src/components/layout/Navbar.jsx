"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Bell,
  ChevronDown,
  CirclePlus,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  Sparkles,
  Store,
  Tag,
  X,
} from "lucide-react";
import Logo from "@/components/ui/Logo";
import Avatar from "@/components/ui/Avatar";
import { Spinner } from "@/components/ui/Skeleton";
import { useAuth } from "@/components/providers/AuthProvider";
import { dashboardHomeFor } from "@/lib/constants";
import { timeAgo } from "@/lib/format";
import { useLockBodyScroll } from "@/lib/hooks";
import { openAssistant } from "@/components/assistant/assistantBus";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  // { label: "Contact", href: "/contact" },
];

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, authedApi, signOut } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menu, setMenu] = useState(null); // "user" | "notifications" | null
  const [search, setSearch] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const userMenuRef = useRef(null);
  const notifRef = useRef(null);

  useLockBodyScroll(mobileOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close every open surface whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
    setMenu(null);
  }, [pathname]);

  // Close dropdowns on outside click / Escape.
  useEffect(() => {
    const onPointerDown = (event) => {
      if (
        menu === "user" &&
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target)
      )
        setMenu(null);
      if (
        menu === "notifications" &&
        notifRef.current &&
        !notifRef.current.contains(event.target)
      )
        setMenu(null);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenu(null);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menu]);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const data = await authedApi("/notifications?limit=8");
      setNotifications(data.items || []);
      setUnread(data.unreadCount || 0);
    } catch {
      // Silent — the bell is a convenience, not a blocking feature.
    }
  }, [authedApi, user]);

  useEffect(() => {
    if (user) {
      loadNotifications();
    } else {
      setNotifications([]);
      setUnread(0);
    }
  }, [user, loadNotifications]);

  const toggleNotifications = async () => {
    const next = menu === "notifications" ? null : "notifications";
    setMenu(next);
    if (next === "notifications") {
      setNotifLoading(true);
      await loadNotifications();
      setNotifLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await authedApi("/notifications/read-all", { method: "PATCH" });
      setNotifications((items) =>
        items.map((item) => ({ ...item, isRead: true })),
      );
      setUnread(0);
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error(error.message || "Could not update notifications");
    }
  };

  const openNotification = async (item) => {
    if (!item.isRead) {
      setNotifications((items) =>
        items.map((entry) =>
          entry.id === item.id ? { ...entry, isRead: true } : entry,
        ),
      );
      setUnread((count) => Math.max(0, count - 1));
      authedApi(`/notifications/${item.id}/read`, { method: "PATCH" }).catch(
        () => {},
      );
    }
    setMenu(null);
    if (item.link) router.push(item.link);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    setMobileOpen(false);
    router.push(
      query ? `/listings?search=${encodeURIComponent(query)}` : "/listings",
    );
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    setMenu(null);
    setMobileOpen(false);
    toast.success("You have been logged out. See you soon!");
    router.push("/");
  };

  const dashHref = dashboardHomeFor(user);
  const isSellerApproved =
    user?.role === "seller" && user?.sellerStatus === "approved";

  return (
    <header
      className={`no-print sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-base-300/70 bg-base-100/90 shadow-[0_8px_30px_rgba(22,48,43,0.07)] backdrop-blur-xl"
          : "border-transparent bg-base-100/75 backdrop-blur-lg"
      }`}
    >
      <div className="container-page flex h-16 items-center gap-3 lg:h-[72px] lg:gap-5">
        <Logo />

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-brand-50 text-brand-800"
                    : "text-base-content/70 hover:bg-base-200/70 hover:text-base-content"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          className="ml-auto hidden min-w-0 flex-1 md:block lg:max-w-xs xl:max-w-sm"
          role="search"
        >
          <label className="relative block">
            <span className="sr-only">Search listings</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search laptops, bikes, guitars…"
              className="h-10 w-full rounded-full border border-base-300 bg-base-100/80 pl-10 pr-4 text-sm text-base-content outline-none transition placeholder:text-base-content/40 focus:border-brand-600 focus:bg-base-100 focus:ring-4 focus:ring-brand-600/10"
            />
          </label>
        </form>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0 lg:gap-2">
          {/* Assistant shortcut */}
          <button
            type="button"
            onClick={() => openAssistant()}
            className="hidden items-center gap-1.5 rounded-full border border-brand-700/15 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100 xl:inline-flex"
            title="Ask Bechedaw Assistant"
          >
            <Sparkles className="h-3.5 w-3.5 text-coral-500" /> Ask Assistant
          </button>

          {loading ? (
            <div
              className="flex h-10 w-10 items-center justify-center text-brand-700"
              aria-label="Checking session"
            >
              <Spinner className="h-5 w-5" />
            </div>
          ) : !user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn-ghost-brand !px-3.5">
                Login
              </Link>
              <Link
                href="/register"
                className="btn-brand !px-4 !py-2.5 text-sm"
              >
                Register
              </Link>
            </div>
          ) : (
            <>
              {/* Notifications */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={toggleNotifications}
                  aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
                  aria-expanded={menu === "notifications"}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-base-content/70 transition hover:bg-base-200 hover:text-base-content"
                >
                  <Bell className="h-[1.15rem] w-[1.15rem]" />
                  {unread > 0 && (
                    <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-coral-500 px-1 text-[10px] font-extrabold text-white ring-2 ring-base-100">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </button>

                {menu === "notifications" && (
                  <div className="animate-pop absolute right-0 top-12 z-50 w-[min(92vw,22rem)] overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-base-200 px-4 py-3">
                      <p className="text-sm font-extrabold">Notifications</p>
                      {unread > 0 ? (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-xs font-bold text-brand-700 hover:text-brand-900"
                        >
                          Mark all as read
                        </button>
                      ) : (
                        <span className="text-xs text-base-content/45">
                          You&apos;re all caught up
                        </span>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifLoading && notifications.length === 0 ? (
                        <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-base-content/55">
                          <Spinner /> Loading notifications…
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="px-4 py-10 text-center">
                          <Bell className="mx-auto mb-2 h-6 w-6 text-base-content/25" />
                          <p className="text-sm font-semibold text-base-content/70">
                            No notifications yet
                          </p>
                          <p className="mt-1 text-xs text-base-content/50">
                            Order updates and listing approvals will show up
                            here.
                          </p>
                        </div>
                      ) : (
                        notifications.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => openNotification(item)}
                            className={`flex w-full items-start gap-3 border-b border-base-200/70 px-4 py-3 text-left transition last:border-0 hover:bg-base-200/50 ${
                              item.isRead ? "bg-base-100" : "bg-brand-50/60"
                            }`}
                          >
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.isRead ? "bg-base-300" : "bg-coral-500"}`}
                            />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-bold text-base-content">
                                {item.title}
                              </span>
                              <span className="mt-0.5 block text-xs leading-relaxed text-base-content/60 line-clamp-2">
                                {item.message}
                              </span>
                              <span className="mt-1 block text-[11px] font-medium text-base-content/40">
                                {timeAgo(item.createdAt)}
                              </span>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setMenu(menu === "user" ? null : "user")}
                  aria-expanded={menu === "user"}
                  aria-label="Open account menu"
                  className="flex items-center gap-2 rounded-full border border-base-300/80 bg-base-100 py-1 pl-1 pr-2 transition hover:border-brand-600/40 hover:bg-brand-50/50"
                >
                  <Avatar src={user.profileImage} name={user.name} size="sm" />
                  <span className="hidden max-w-24 truncate text-sm font-bold text-base-content sm:block">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-base-content/50 transition ${menu === "user" ? "rotate-180" : ""}`}
                  />
                </button>

                {menu === "user" && (
                  <div className="animate-pop absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl">
                    <div className="flex items-center gap-3 border-b border-base-200 bg-base-200/40 px-4 py-3.5">
                      <Avatar
                        src={user.profileImage}
                        name={user.name}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-base-content/55">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <div className="p-1.5">
                      <Link
                        href={dashHref}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 transition hover:bg-brand-50 hover:text-brand-800"
                      >
                        <LayoutDashboard className="h-4 w-4" />{" "}
                        {user.role === "admin"
                          ? "Admin Dashboard"
                          : isSellerApproved
                            ? "Seller Dashboard"
                            : "My Dashboard"}
                      </Link>
                      {isSellerApproved && (
                        <Link
                          href="/dashboard/seller/listings"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 transition hover:bg-brand-50 hover:text-brand-800"
                        >
                          <Tag className="h-4 w-4" /> My Listings
                        </Link>
                      )}
                      {user.role !== "admin" && !isSellerApproved && (
                        <Link
                          href="/dashboard/user/become-seller"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 transition hover:bg-brand-50 hover:text-brand-800"
                        >
                          <Store className="h-4 w-4" /> Become a Seller
                        </Link>
                      )}
                      <Link
                        href="/dashboard/user/orders"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 transition hover:bg-brand-50 hover:text-brand-800"
                      >
                        <Package className="h-4 w-4" /> My Orders
                      </Link>
                      <Link
                        href="/dashboard/user/wishlist"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 transition hover:bg-brand-50 hover:text-brand-800"
                      >
                        <Heart className="h-4 w-4" /> Wishlist
                        {user.wishlistCount > 0 && (
                          <span className="ml-auto rounded-full bg-sand-100 px-2 py-0.5 text-[11px] font-bold text-base-content/60">
                            {user.wishlistCount}
                          </span>
                        )}
                      </Link>
                      <Link
                        href="/dashboard/profile"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 transition hover:bg-brand-50 hover:text-brand-800"
                      >
                        <Settings className="h-4 w-4" /> Profile Settings
                      </Link>
                    </div>
                    <div className="border-t border-base-200 p-1.5">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                      >
                        {signingOut ? (
                          <Spinner />
                        ) : (
                          <LogOut className="h-4 w-4" />
                        )}{" "}
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-base-content/80 transition hover:bg-base-200 lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="animate-fade-up fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-base-200 bg-base-100/98 backdrop-blur-xl lg:hidden">
          <div className="container-page space-y-5 py-5">
            <form onSubmit={handleSearch} role="search">
              <label className="relative block">
                <span className="sr-only">Search listings</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search laptops, bikes, guitars…"
                  className="h-12 w-full rounded-2xl border border-base-300 bg-base-100 pl-11 pr-4 text-sm outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10"
                />
              </label>
            </form>

            <nav className="grid gap-1" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-[15px] font-bold transition ${
                    isActive(pathname, link.href)
                      ? "bg-brand-50 text-brand-800"
                      : "text-base-content/80 hover:bg-base-200"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAssistant();
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-brand-700/15 bg-brand-50 px-4 py-3.5 text-left"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-brand-900">
                  Ask Bechedaw Assistant
                </span>
                <span className="block text-xs text-brand-800/70">
                  Get real listing picks in seconds
                </span>
              </span>
            </button>

            {!loading && !user && (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline-brand w-full"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-brand w-full"
                >
                  Register
                </Link>
              </div>
            )}

            {user && (
              <div className="space-y-3 rounded-2xl border border-base-300/80 bg-base-200/40 p-4">
                <div className="flex items-center gap-3">
                  <Avatar src={user.profileImage} name={user.name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-base-content/55">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="grid gap-1">
                  <Link
                    href={dashHref}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 hover:bg-base-100"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  {isSellerApproved && (
                    <Link
                      href="/dashboard/seller/listings/new"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 hover:bg-base-100"
                    >
                      <CirclePlus className="h-4 w-4" /> Add Listing
                    </Link>
                  )}
                  <Link
                    href="/dashboard/user/orders"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 hover:bg-base-100"
                  >
                    <Package className="h-4 w-4" /> My Orders
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-base-content/80 hover:bg-base-100"
                  >
                    <Settings className="h-4 w-4" /> Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
