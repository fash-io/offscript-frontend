"use client";

import { useState } from "react";

type PreviewControlsProps = {
  loggedIn: boolean;
  onChange: (loggedIn: boolean) => void;
};

export function PreviewControls({ loggedIn, onChange }: PreviewControlsProps) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        className="fixed bottom-3 left-3 z-[95] rounded-[3px] border border-[#3a3a3a] bg-offscript-surface px-3 py-2 font-mono text-[10px] uppercase text-offscript-muted"
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open prototype controls"
      >
        Preview
      </button>
    );
  }
  return (
    <div className="fixed bottom-3 left-3 z-[95] flex rounded-[3px] border border-[#3a3a3a] bg-offscript-surface font-mono text-[11px]" role="group" aria-label="Prototype preview">
      <span className="px-2 py-1.5 text-[#777]">Preview</span>
      <button className={`px-2.5 py-1.5 ${!loggedIn ? "bg-offscript-lime text-[#171717]" : "text-offscript-muted"}`} onClick={() => onChange(false)}>Logged out</button>
      <button className={`px-2.5 py-1.5 ${loggedIn ? "bg-offscript-lime text-[#171717]" : "text-offscript-muted"}`} onClick={() => onChange(true)}>Logged in</button>
      <button className="px-2.5 py-1.5 text-offscript-muted" type="button" onClick={() => setOpen(false)} aria-label="Collapse prototype controls">×</button>
    </div>
  );
}
