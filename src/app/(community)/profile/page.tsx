import type { Metadata } from "next";
import { ProfilePage } from "@/components/community/ProfilePage";

export const metadata: Metadata = {
  title: "Your Profile — OFFSCRIPT.",
};

export default function ProfileRoute() {
  return <ProfilePage />;
}
