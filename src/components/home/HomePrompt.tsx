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
      <div className="flex items-center gap-3 border-b border-white/15 pb-2">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-offscript-surface text-xs font-semibold max-[380px]:hidden">
          T
        </span>
        <button
          type="button"
          className="min-h-11 min-w-0 flex-1 text-left text-[15px] text-offscript-muted hover:text-offscript-text"
          onClick={() => requireAuth("share on Offscript", () => open({ kind: "thought" }))}
        >
          Share a thought…
        </button>
        <button
          type="button"
          className="min-h-11 shrink-0 text-sm font-medium underline decoration-offscript-lime decoration-2 underline-offset-[6px]"
          onClick={() => requireAuth("start a conversation", () => open({ kind: "conversation" }))}
        >
          Start a conversation
        </button>
      </div>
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
