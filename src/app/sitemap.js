const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
const backendUrl = (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");

// Generated on request so newly approved listings and categories appear without a redeploy.
export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/listings", priority: 0.9, changeFrequency: "daily" },
  { path: "/categories", priority: 0.8, changeFrequency: "weekly" },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
  { path: "/become-seller", priority: 0.7, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

async function fetchJson(path) {
  try {
    const response = await fetch(`${backendUrl}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export default async function sitemap() {
  const now = new Date();

  const [categoriesRes, listingsRes] = await Promise.all([
    fetchJson("/api/categories"),
    fetchJson("/api/listings?sort=newest&limit=50"),
  ]);

  const categories = (categoriesRes?.categories || []).filter((category) => category?.slug);
  const listings = (listingsRes?.items || []).filter((listing) => listing?.id);

  return [
    ...STATIC_PATHS.map((entry) => ({
      url: `${siteUrl}${entry.path === "/" ? "" : entry.path}`,
      lastModified: now,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })),
    ...categories.map((category) => ({
      url: `${siteUrl}/categories/${category.slug}`,
      lastModified: category.updatedAt ? new Date(category.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.7,
    })),
    ...listings.map((listing) => ({
      url: `${siteUrl}/listings/${listing.id}`,
      lastModified: listing.updatedAt || listing.createdAt ? new Date(listing.updatedAt || listing.createdAt) : now,
      changeFrequency: "weekly",
      priority: 0.6,
    })),
  ];
}
