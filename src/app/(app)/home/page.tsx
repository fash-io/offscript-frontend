import type { Metadata } from "next";
import { DiscoveryPage } from "@/components/community/DiscoveryPage";

export const metadata: Metadata = {
  title: "Home — OFFSCRIPT.",
};

export default function HomeRoute() {
  return <DiscoveryPage />;
}
