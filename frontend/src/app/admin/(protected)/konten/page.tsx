import { redirect } from "next/navigation";

export default function LegacyKontenRedirectPage() {
  redirect("/admin/publications");
}
