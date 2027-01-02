"use client";

import { usePublishing } from "@/components/publish/Publishing";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

/** Home’s way into the composer. */
export function HomePrompt() {
  const { open } = usePublishing();
  const { requireAuth } = usePrototypeState();

  return (
    <div className="mx-auto mb-4 max-w-[720px]">
      <button
        type="button"
        className="group flex min-h-12 w-full items-center gap-3 border-b border-white/15 pb-2 text-left"
        onClick={() => requireAuth("share on Offscript", () => open())}
      >
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-offscript-surface text-xs font-semibold"
        >
          T
        </span>
        <span className="text-[16px] text-offscript-muted group-hover:text-offscript-text">
          What’s on your mind?
        </span>
      </button>
    </div>
  );
}
