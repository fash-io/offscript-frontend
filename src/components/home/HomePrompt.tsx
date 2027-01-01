"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePublishing } from "@/components/publish/Publishing";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

/** Home’s way into the composer. It also confirms publishing in place, so nothing covers the feed. */
export function HomePrompt() {
  const { open, published, dismissPublished, claimNotice } = usePublishing();
  const { requireAuth } = usePrototypeState();

  useEffect(() => claimNotice(), [claimNotice]);

  return (
    <div className="mx-auto mb-4 max-w-[720px]">
      <button
        type="button"
        className="group flex min-h-12 w-full items-center gap-3 border-b border-white/15 pb-2 text-left"
        onClick={() => requireAuth("share on Offscript", () => open())}
      >
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-offscript-surface text-xs font-semibold">
          T
        </span>
        <span className="text-[16px] text-offscript-muted group-hover:text-offscript-text">
          What’s on your mind?
        </span>
      </button>
      {published && (
        <p role="status" className="meta m-0 flex items-center gap-3">
          Published to your profile.
          <Link href={`/conversations/${published}`} onClick={dismissPublished} className="inline-flex min-h-11 items-center text-offscript-text underline">
            View
          </Link>
        </p>
      )}
    </div>
  );
}
