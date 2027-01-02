"use client";

import type { ReactNode } from "react";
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
      {/* Three things only: back, where you are, share. */}
      <div className="sticky top-0 z-[5] grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 bg-[rgba(23,23,23,0.72)] px-page-gutter py-[calc(14px+env(safe-area-inset-top,0px))] backdrop-blur-xl">
        <BackButton
          className="border-b-2 border-offscript-lime bg-transparent p-0 pb-[3px] text-[15px] font-semibold text-inherit no-underline"
          fallbackHref={backHref}
        >
          ← Back
        </BackButton>
        <span className="min-w-0 text-center">
          <span className="mono line-clamp-2 break-words">{breadcrumb}</span>
          {marker && (
            <span className="mono block text-offscript-lime">{marker}</span>
          )}
        </span>
        <CopyLinkButton onMessage={setToast} />
      </div>
      <Toast message={toast} />
    </>
  );
}
