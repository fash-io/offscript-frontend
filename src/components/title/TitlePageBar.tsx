"use client";

import type { ReactNode } from "react";
import { CreateButton } from "@/components/publish/Publishing";
import { BackButton } from "@/components/navigation/BackButton";
import { CopyLinkButton } from "@/components/shared/CopyLinkButton";
import { Toast } from "@/components/overlays/Toast";
import { useToast } from "@/hooks/useToast";

export function TitlePageBar({
  backHref,
  breadcrumb,
  marker,
}: {
  backHref: string;
  breadcrumb: ReactNode;
  marker?: string;
}) {
  const [toast, setToast] = useToast();

  return (
    <>
      <div className="sticky top-0 z-[5] flex items-center justify-between gap-3 bg-[rgba(23,23,23,0.72)] px-page-gutter py-[calc(14px+env(safe-area-inset-top,0px))] backdrop-blur-xl max-md:flex-wrap">
        <span className="flex flex-wrap items-center gap-[14px]">
          <BackButton
            className="border-b-2 border-offscript-lime bg-transparent p-0 pb-[3px] text-[15px] font-semibold text-inherit no-underline"
            fallbackHref={backHref}
          >
            ← Back
          </BackButton>
        </span>
        {marker && <span className="mono text-offscript-lime">{marker}</span>}
        <span className="mono">{breadcrumb}</span>
        <CreateButton />
        <CopyLinkButton onMessage={setToast} />
      </div>
      <Toast message={toast} />
    </>
  );
}
