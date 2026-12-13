import type { Metadata } from "next";
import { EditorialExplorePage } from "@/components/explore/EditorialExplorePage";

export const metadata: Metadata = {
  title: "Explore — OFFSCRIPT.",
};

export default function ExplorePage() {
  return <EditorialExplorePage />;
}
