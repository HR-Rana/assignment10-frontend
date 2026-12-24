export const SITE = {
  name: "Bechedaw",
  domain: "bechedaw.com",
  tagline: "Buy & sell pre-loved treasures across Bangladesh.",
  email: "hello@bechedaw.com",
  phone: "+880 1700-123456",
  address: "Level 4, House 27, Road 11, Banani, Dhaka 1213",
};

export const CONDITIONS = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

export const CONDITION_LABELS = Object.fromEntries(CONDITIONS.map((item) => [item.value, item.label]));

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most popular" },
];

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export const ORDER_STATUS_LABELS = {
  pending: "Pending payment",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const PAYMENT_STATUS_LABELS = {
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
  pending: "Pending",
};

export const LISTING_STATUS_LABELS = {
  pending: "Pending review",
  approved: "Live",
  rejected: "Needs changes",
  sold: "Sold",
};

export const APPLICATION_STATUS_LABELS = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
};

export const ROLE_LABELS = {
  user: "Buyer",
  seller: "Seller",
  admin: "Admin",
};

export const STATUS_TONES = {
  // order / payment / listing / application
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  unpaid: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-sky-50 text-sky-800 border-sky-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  sold: "bg-slate-100 text-slate-700 border-slate-200",
  live: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-50 text-rose-800 border-rose-200",
  failed: "bg-rose-50 text-rose-800 border-rose-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  refunded: "bg-violet-50 text-violet-800 border-violet-200",
  banned: "bg-rose-50 text-rose-800 border-rose-200",
  neutral: "bg-sand-100 text-base-content/70 border-base-300",
};

export const REPORT_REASONS = [
  "The item is not as described",
  "I could not reach the seller",
  "The seller asked for payment outside Bechedaw",
  "The listing looks fraudulent or stolen",
  "Something else",
];

export const SAFETY_TIPS = [
  "Always pay through Bechedaw checkout so your payment is verified on our server.",
  "Inspect the item in person when you choose local pickup.",
  "Never send advance bKash/Nagad money to a seller who asks to go off-platform.",
  "Check the seller's rating and reviews before you buy.",
];

export const DASHBOARD_NAV = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: "LayoutDashboard" },
    { label: "My Orders", href: "/dashboard/user/orders", icon: "Package" },
    { label: "Wishlist", href: "/dashboard/user/wishlist", icon: "Heart" },
    { label: "My Reviews", href: "/dashboard/user/reviews", icon: "Star" },
    { label: "Become a Seller", href: "/dashboard/user/become-seller", icon: "Store" },
  ],
  seller: [
    { label: "Seller Overview", href: "/dashboard/seller", icon: "ChartNoAxesColumnIncreasing" },
    { label: "My Listings", href: "/dashboard/seller/listings", icon: "Tag" },
    { label: "Add Listing", href: "/dashboard/seller/listings/new", icon: "CirclePlus" },
    { label: "Sales & Orders", href: "/dashboard/seller/orders", icon: "Truck" },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: "LayoutDashboard" },
    { label: "Users", href: "/dashboard/admin/users", icon: "Users" },
    { label: "Sellers", href: "/dashboard/admin/sellers", icon: "BadgeCheck" },
    { label: "Listings", href: "/dashboard/admin/listings", icon: "Tag" },
    { label: "Categories", href: "/dashboard/admin/categories", icon: "Shapes" },
    { label: "Orders", href: "/dashboard/admin/orders", icon: "Package" },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: "CreditCard" },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: "MessageSquareText" },
  ],
  account: [
    { label: "Profile Settings", href: "/dashboard/profile", icon: "Settings" },
  ],
};

export function dashboardHomeFor(user) {
  if (!user) return "/login";
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "seller" && user.sellerStatus === "approved") return "/dashboard/seller";
  return "/dashboard/user";
}

export const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@bechedaw.com", password: "Admin@12345", hint: "Full moderation & analytics" },
  { role: "Seller", email: "seller@bechedaw.com", password: "Demo@12345", hint: "Approved seller with sales" },
  { role: "Buyer", email: "buyer@bechedaw.com", password: "Demo@12345", hint: "Orders, wishlist & reviews" },
];
