import type { PropsWithChildren } from "react";
import { ApplicationNavigation } from "@/components/navigation/ApplicationNavigation";

export default function CommunityLayout({ children }: PropsWithChildren) {
  return (
    <>
      <ApplicationNavigation />
      {children}
    </>
  );
}
