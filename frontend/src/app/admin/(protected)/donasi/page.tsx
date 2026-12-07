import { redirect } from "next/navigation";

export default function LegacyDonasiRedirectPage() {
  redirect("/admin/donations");
}
