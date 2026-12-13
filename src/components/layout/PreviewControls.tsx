"use client";

type PreviewControlsProps = {
  loggedIn: boolean;
  onChange: (loggedIn: boolean) => void;
};

export function PreviewControls({ loggedIn, onChange }: PreviewControlsProps) {
  return (
    <div className="fixed bottom-3 left-3 z-[95] flex rounded-[3px] border border-[#3a3a3a] bg-offscript-surface font-mono text-[11px]" role="group" aria-label="Prototype preview">
      <span className="px-2 py-1.5 text-[#777]">Preview</span>
      <button className={`px-2.5 py-1.5 ${!loggedIn ? "bg-offscript-lime text-[#171717]" : "text-offscript-muted"}`} onClick={() => onChange(false)}>Logged out</button>
      <button className={`px-2.5 py-1.5 ${loggedIn ? "bg-offscript-lime text-[#171717]" : "text-offscript-muted"}`} onClick={() => onChange(true)}>Logged in</button>
    </div>
  );
}
