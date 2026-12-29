"use client";

import { type ReactNode } from "react";
import { InitialAvatar } from "@/components/shared/InitialAvatar";

export type CastCredit = {
  name: string;
  character: string;
  hue: number;
};

export function CastAndCrew({
  credits,
  onSelectPerson,
}: {
  credits: CastCredit[];
  onSelectPerson?: (name: string) => void;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">
      <p className="mono text-offscript-lime">Cast and crew</p>
      <div className="my-5 mb-7 flex flex-wrap gap-x-[clamp(20px,4vw,56px)] gap-y-5">
        {credits.map((credit, index) => (
          <div
            className="flex items-center gap-3 max-w-[46%] break-words max-[400px]:max-w-full [&>*:last-child]:min-w-0"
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
    </section>
  );
}
