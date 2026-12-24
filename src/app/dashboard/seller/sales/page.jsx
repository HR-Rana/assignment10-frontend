import SalesClient from "@/components/seller/SalesClient";

export const metadata = {
  title: "Sales & Orders",
  description: "Manage paid orders, shipments and deliveries for your Bechedaw shop.",
  robots: { index: false, follow: false },
};

/**
 * Notification links from the server point sellers to /dashboard/seller/sales,
 * while the sidebar links to /dashboard/seller/orders. Both render the same screen.
 */
export default function SellerSalesAliasPage() {
  return <SalesClient />;
}
