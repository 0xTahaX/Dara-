import { redirect } from "next/navigation";
import { getNavigationHref } from "@/config/navigation";

export default function HomePage() {
  redirect(getNavigationHref("dashboard"));
}
