import type { Metadata } from "next";
import { PeopleDirectoryPage } from "@/components/people/PeopleDirectoryPage";

export const metadata: Metadata = {
  title: "People — OFFSCRIPT.",
};

export default function ExplorePeoplePage() {
  return <PeopleDirectoryPage />;
}
