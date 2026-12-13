import type { PropsWithChildren } from "react";
import { ApplicationNavigation } from "@/components/navigation/ApplicationNavigation";

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <>
      <ApplicationNavigation />
      {children}
    </>
  );
}
