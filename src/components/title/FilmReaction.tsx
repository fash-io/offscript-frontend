"use client";

import { useState } from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";
import { LeadText } from "@/components/shared/LeadText";

export function FilmReaction({ title }: { title: Title }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { loggedIn, titles: actions } = usePrototypeState();
  const slug = slugify(title.name);
  const titleIndex = titles.findIndex((entry) => slugify(entry.name) === slug);
  const base =
    titleIndex >= 0 && titleIndex % 5 !== 4
      ? {
          percentage: 60 + ((titleIndex * 7) % 35),
          total: 200 + ((titleIndex * 53) % 900),
        }
      : null;

  if (!base) {
    return (
      <div>
        <p className="mono text-offscript-lime">Community reaction</p>
        <LeadText>
          Not enough reactions yet to show a figure. Be one of the first.
        </LeadText>
      </div>
    );
  }

  const liked =
    Math.round((base.total * base.percentage) / 100) +
    (actions.liked.has(slug) ? 1 : 0);
  const total =
    base.total +
    (actions.liked.has(slug) || actions.disliked.has(slug) ? 1 : 0);
  const percentage = Math.round((liked / total) * 100);
  const tastePercentage =
    loggedIn && total >= 300
      ? Math.max(40, Math.min(97, percentage + ((titleIndex * 3) % 9) - 4))
      : null;

  return (
    <div>
      <p className="mono text-offscript-lime">Community reaction</p>
      <div className="my-5 flex flex-wrap items-end gap-x-[clamp(24px,6vw,96px)] gap-y-6 max-md:gap-x-7 max-md:gap-y-[18px]">
        <div className="grid gap-2">
          <p className="m-0 font-display text-[clamp(56px,10vw,132px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(44px,15vw,72px)]">
            {percentage}%
          </p>
          <span className="mono">liked it</span>
        </div>
        <div className="grid gap-2">
          {tastePercentage !== null ? (
            <>
              <p className="m-0 font-display text-[clamp(56px,10vw,132px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(44px,15vw,72px)]">
                {tastePercentage}%
              </p>
              <span>among people with your taste</span>
            </>
          ) : (
            <span className="mono max-w-[24ch]">
              Sign in to see how people with your taste reacted.
            </span>
          )}
        </div>
        <div className="grid gap-2">
          <p className="m-0 font-display text-[clamp(56px,10vw,132px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(44px,15vw,72px)]">
            {total}
          </p>
          <span className="mono">people reacted</span>
        </div>
      </div>
      <button
        className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold"
        type="button"
        aria-expanded={detailsOpen}
        onClick={() => setDetailsOpen((open) => !open)}
      >
        {detailsOpen ? "Hide reaction details" : "Reaction details"}
      </button>
      {detailsOpen && (
        <div className="mt-[18px] max-w-[420px]">
          <p className="mono">Liked {liked}</p>
          <div className="h-1.5 bg-[#3a3a3a]">
            <i
              className="block h-full bg-offscript-lime"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="mono mt-3">Disliked {total - liked}</p>
          <div className="h-1.5 bg-[#3a3a3a]">
            <i
              className="block h-full bg-[#777]"
              style={{ width: `${100 - percentage}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
