"use client";

import { useState } from "react";
import { ActionButton } from "@/components/shared/ActionButton";
import { ReactionStats } from "@/components/shared/ReactionStats";
import { getReactionSummary } from "@/lib/utils/series";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

type SeriesReactionProps = {
  reactionKey: string;
  label?: string;
  note?: string;
  compact?: boolean;
};

export function SeriesReaction({
  reactionKey,
  label,
  compact = false,
}: SeriesReactionProps) {
  const [reactions, setReactions] = useState<
    Record<string, "like" | "dislike">
  >({});
  const reaction = reactions[reactionKey] ?? null;
  const { requireAuth } = usePrototypeState();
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
      {label && <p className="mono mb-2">{label}</p>}
      <ReactionStats
        compact={compact}
        percentage={percentage}
        total={total}
        middle={
          <span className="mono max-w-[24ch]">
            Sign in to see how people with your taste reacted.
          </span>
        }
      />
      <div className="flex flex-wrap gap-2">
        <ActionButton
          active={reaction === "like"}
          type="button"
          aria-pressed={reaction === "like"}
          onClick={() =>
            requireAuth("Like this series", () => updateReaction("like"))
          }
        >
          {reaction === "like" ? "Liked" : "Like"}
        </ActionButton>
        <ActionButton
          active={reaction === "dislike"}
          type="button"
          aria-pressed={reaction === "dislike"}
          onClick={() =>
            requireAuth("Dislike this series", () => updateReaction("dislike"))
          }
        >
          {reaction === "dislike" ? "Disliked" : "Dislike"}
        </ActionButton>
      </div>
    </div>
  );
}
