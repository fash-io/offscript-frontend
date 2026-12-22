"use client";

import { useState } from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

export function PreviewControls() {
  const { loggedIn, setLoggedIn } = usePrototypeState();
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        className="fixed bottom-3 left-3 z-[95] rounded-[3px] border border-[#3a3a3a] bg-offscript-surface px-3 py-2 font-mono text-[10px] uppercase text-offscript-muted max-[900px]:bottom-[calc(60px+env(safe-area-inset-bottom,0px))]"
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open prototype controls"
      >
        Preview
      </button>
    );
  }
  return (
    <div className="fixed bottom-3 left-3 z-[95] flex max-h-[72vh] w-[min(240px,calc(100vw-24px))] flex-col overflow-auto rounded-[3px] border border-[#3a3a3a] bg-[#0f0f0f] font-mono text-[11px] max-[900px]:bottom-[calc(60px+env(safe-area-inset-bottom,0px))]" role="group" aria-label="Prototype preview">
      <span className="px-2 py-1.5 text-[#777]">Preview</span>
      <button className={`border border-[#333] px-2.5 py-1.5 ${!loggedIn ? "bg-offscript-lime text-[#171717]" : "text-offscript-muted"}`} onClick={() => setLoggedIn(false)}>Logged out</button>
      <button className={`border border-[#333] px-2.5 py-1.5 ${loggedIn ? "bg-offscript-lime text-[#171717]" : "text-offscript-muted"}`} onClick={() => setLoggedIn(true)}>Logged in</button>
      <button className="px-2.5 py-1.5 text-offscript-muted" type="button" onClick={() => setOpen(false)} aria-label="Collapse prototype controls">×</button>
    </div>
  );
}
