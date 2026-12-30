"use client";

import { useState, type ReactNode } from "react";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { Disclosure } from "@/components/title/Disclosure";
import { PersonLink } from "@/components/title/PersonLink";

export type CastCredit = {
  name: string;
  character: string;
  hue: number;
};

const PRINCIPAL = 6;

export function CastAndCrew({
  credits,
  children,
  behindLabel = "Behind the film",
}: {
  credits: CastCredit[];
  /** Crew, shown under "Behind the film". */
  children?: ReactNode;
  behindLabel?: string;
}) {
  const [all, setAll] = useState(false);
  return (
    <section className="min-w-0">
      <p className="mono text-offscript-lime">Cast and crew</p>
      <ul className="m-0 my-5 grid list-none grid-cols-2 gap-x-6 gap-y-6 p-0 max-[359px]:grid-cols-1 md:grid-cols-3">
        {(all ? credits : credits.slice(0, PRINCIPAL)).map((credit) => (
          <li
            className="flex min-w-0 items-center gap-3 break-words"
            key={credit.name}
          >
            <InitialAvatar
              hue={credit.hue}
              initials={credit.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            />
            <span className="min-w-0">
              <PersonLink name={credit.name} />
              <span className="mono block">{credit.character}</span>
            </span>
          </li>
        ))}
      </ul>
      {credits.length > PRINCIPAL && (
        <button
          className="mono min-h-11 underline"
          type="button"
          aria-expanded={all}
          onClick={() => setAll((value) => !value)}
        >
          {all ? "Show principal cast" : "View full cast"}
        </button>
      )}
      {children && <Disclosure label={behindLabel}>{children}</Disclosure>}
    </section>
  );
}
