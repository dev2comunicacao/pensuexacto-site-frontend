import Error404 from "@/components/main/pages/error-404";
import { setRequestLocale } from "next-intl/server";

export const instant = false;

export default function NotFound() {
  setRequestLocale("en");
  return <Error404 />;
}
