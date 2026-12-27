import type { ReactNode } from "react";
import { TitlePageBar } from "@/components/title/TitlePageBar";

type SeriesPageBarProps = {
  backHref: string;
  breadcrumb: ReactNode;
};

export function SeriesPageBar({ backHref, breadcrumb }: SeriesPageBarProps) {
  return <TitlePageBar backHref={backHref} breadcrumb={breadcrumb} />;
}
