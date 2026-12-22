import type { Metadata } from "next";
import { AuthenticatedHome } from "@/components/home/AuthenticatedHome";

export const metadata: Metadata = {
  title: "Home — OFFSCRIPT.",
};

export default function HomeRoute() {
  return <AuthenticatedHome />;
}
