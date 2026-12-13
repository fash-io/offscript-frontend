"use client";

import { useState } from "react";
import { ActionButton } from "@/components/shared/ActionButton";
import { getReactionSummary } from "@/lib/utils/series";

type SeriesReactionProps = {
  reactionKey: string;
  label: string;
};

export function SeriesReactionCompact({
  reactionKey,
  label,
}: SeriesReactionProps) {
  const [reactions, setReactions] = useState<
    Record<string, "like" | "dislike">
  >({});
  const reaction = reactions[reactionKey] ?? null;
  const base = getReactionSummary(reactionKey);
  const liked = base.liked + (reaction === "like" ? 1 : 0);
  const total = base.total + (reaction ? 1 : 0);
  const percentage = Math.round((liked / total) * 100);

  const updateReaction = (next: "like" | "dislike") => {
    setReactions((current) => {
      if (current[reactionKey] === next) {
        const updated = { ...current };
        delete updated[reactionKey];
        return updated;
      }
      return { ...current, [reactionKey]: next };
    });
  };

  return (
    <div>
      <p className="mono text-offscript-lime">{label}</p>
      <div className="my-5 grid grid-cols-3 items-end gap-y-6 max-md:gap-x-7 gap-2 max-md:gap-y-[18px]">
        <div className="grid gap-2 text-sm">
          <p className="m-0 font-display text-[clamp(56px,7vw,80px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(34px,10vw,50px)]">
            {percentage}%
          </p>
          <span>liked it</span>
        </div>
        <div className="grid gap-2">
          <span className="mono max-w-[24ch]">
            Sign in to see how people with your taste reacted.
          </span>
        </div>
        <div className="grid gap-2 text-sm">
          <p className="m-0 font-display text-[clamp(56px,7vw,80px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(34px,10vw,50px)]">
            {total}
          </p>
          <span>people reacted</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <ActionButton
          active={reaction === "like"}
          type="button"
          aria-pressed={reaction === "like"}
          onClick={() => updateReaction("like")}
        >
          {reaction === "like" ? "Liked" : "Like"}
        </ActionButton>
        <ActionButton
          active={reaction === "dislike"}
          type="button"
          aria-pressed={reaction === "dislike"}
          onClick={() => updateReaction("dislike")}
        >
          {reaction === "dislike" ? "Disliked" : "Dislike"}
        </ActionButton>
      </div>
    </div>
  );
}
