"use client";

import { useState, type ReactNode } from "react";
import { InitialAvatar } from "@/components/shared/InitialAvatar";

export type CastCredit = {
  name: string;
  character: string;
  hue: number;
};

export function CastAndCrew({
  credits,
  onSelectPerson,
  children,
}: {
  credits: CastCredit[];
  onSelectPerson?: (name: string) => void;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="min-w-0">
      <p className="mono text-offscript-lime">Cast and crew</p>
      <div className="my-5 mb-7 flex flex-wrap gap-x-[clamp(20px,4vw,56px)] gap-y-5">
        {credits.map((credit, index) => (
          <div
            className="flex items-center gap-3"
            style={{ marginTop: `${(index * 23) % 40}px` }}
            key={credit.name}
          >
            <InitialAvatar
              hue={credit.hue}
              initials={credit.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
              large
            />
            <span>
              {onSelectPerson ? (
                <button
                  className="border-b border-[#555] text-left font-semibold transition-colors hover:border-offscript-lime hover:text-offscript-lime focus-visible:border-offscript-lime focus-visible:text-offscript-lime"
                  type="button"
                  onClick={() => onSelectPerson(credit.name)}
                >
                  {credit.name}
                </button>
              ) : (
                <span className="border-b border-[#555] font-semibold">
                  {credit.name}
                </span>
              )}
              <i className="block font-mono text-[11px] not-italic text-offscript-muted">
                {credit.character}
              </i>
            </span>
          </div>
        ))}
      </div>
      <button
        className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold"
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}
      >
        {expanded ? "Hide full cast and crew" : "Full cast and crew"}
      </button>
      {expanded && <div className="mt-5 grid gap-2">{children}</div>}
    </section>
  );
}
