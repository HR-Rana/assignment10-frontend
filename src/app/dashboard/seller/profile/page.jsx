import { redirect } from "next/navigation";

/** Seller notifications link to /dashboard/seller/profile; profile settings live in one shared place. */
export default function SellerProfileRedirectPage() {
  redirect("/dashboard/profile");
}
