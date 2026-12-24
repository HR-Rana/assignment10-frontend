import SalesClient from "@/components/seller/SalesClient";

export const metadata = {
  title: "Sales & Orders",
  description: "Manage paid orders, shipments and deliveries for your Bechedaw shop.",
  robots: { index: false, follow: false },
};

export default function SellerOrdersPage() {
  return <SalesClient />;
}
