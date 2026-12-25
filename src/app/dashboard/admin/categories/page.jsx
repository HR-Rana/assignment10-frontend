import AdminCategoriesClient from "./AdminCategoriesClient";

export const metadata = {
  title: "Manage Categories",
  description: "Create, edit, activate and remove Bechedaw marketplace categories.",
  robots: { index: false, follow: false },
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesClient />;
}
