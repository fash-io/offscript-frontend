"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CopyLinkButton } from "@/components/shared/CopyLinkButton";
import { Toast } from "@/components/overlays/Toast";
import { useToast } from "@/hooks/useToast";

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
  const [toast, setToast] = useToast();

  return (
    <>
      <div className="sticky top-0 z-[5] flex items-center justify-between gap-3 bg-[rgba(23,23,23,0.72)] px-[clamp(16px,4vw,48px)] py-[calc(14px+env(safe-area-inset-top,0px))] backdrop-blur-xl max-md:flex-wrap">
        <span className="flex flex-wrap items-center gap-[14px]">
          <Link
            className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold no-underline"
            href={backHref}
          >
            ← Back
          </Link>
        </span>
        {placeholder && (
          <span className="mono text-offscript-lime">Placeholder series</span>
        )}
        <span className="mono">{breadcrumb}</span>
        <CopyLinkButton onMessage={setToast} />
      </div>
      <Toast message={toast} />
    </>
  );
}
