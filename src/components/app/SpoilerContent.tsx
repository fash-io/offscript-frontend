"use client";

import { useState, type ReactNode } from "react";

export function SpoilerContent({
  children,
  description,
}: {
  children: ReactNode;
  description: string;
}) {
  const [revealed, setRevealed] = useState(false);

  if (revealed) {
    return <>{children}</>;
  }

  return (
    <button
      aria-label={`Reveal spoiler: ${description}`}
      className="relative block w-full text-left"
      type="button"
      onClick={() => setRevealed(true)}
    >
      <span className="pointer-events-none block select-none blur-[7px]">
        {children}
      </span>
      <span className="absolute inset-0 grid place-items-center font-mono text-xs text-offscript-lime">
        Spoiler - click to reveal
      </span>
    </button>
  );
}
