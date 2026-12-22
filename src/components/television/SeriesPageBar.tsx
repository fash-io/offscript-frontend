import type { ReactNode } from "react";
import { TitlePageBar } from "@/components/title/TitlePageBar";

type SeriesPageBarProps = {
  backHref: string;
  breadcrumb: ReactNode;
  placeholder?: boolean;
};

export function SeriesPageBar({
  backHref,
  breadcrumb,
  placeholder = false,
}: SeriesPageBarProps) {
  return (
    <TitlePageBar
      backHref={backHref}
      breadcrumb={breadcrumb}
      marker={placeholder ? "Placeholder series" : undefined}
    />
  );
}
