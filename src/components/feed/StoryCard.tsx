"use client";

import { useId, useState } from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { DisplayText } from "@/components/shared/DisplayText";
import { ActionButton } from "@/components/shared/ActionButton";
import type { Story } from "@/lib/data/feed";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

const kindLabel = { recognition: "Awards", industry: "Industry", title: "Title update" } as const;

function Art({ story, className }: { story: Story; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`artwork-surface relative block overflow-hidden ${className}`}
      style={{ "--h": story.hue } as React.CSSProperties}
    >
      <b className="absolute bottom-[8%] left-[8%] right-[8%] font-display text-[clamp(14px,14cqw,56px)] font-black uppercase leading-[.86] text-[#f4f0e8] [font-stretch:62%]">
        {story.entities[0].name}
      </b>
    </span>
  );
}

/** One story, shared by For You and Following. `reason` says why it is here. */
export function StoryCard({ story, reason }: { story: Story; reason: string }) {
  const { followedEntities, toggleEntityFollow } = usePrototypeState();
  const [open, setOpen] = useState(false);
  const panel = useId();
  const major = story.weight === "major";
  const recognition = story.kind === "recognition";
  const unconfirmed = story.certainty !== "Confirmed";

  return (
    <article className={`border-t border-[#333] ${major ? "py-7" : "py-5"}`}>
      <p className="mono mb-2 text-offscript-lime">{reason}</p>
      <div
        className={
          major
            ? "grid gap-4"
            : story.weight === "standard"
              ? "grid grid-cols-[minmax(0,1fr)_96px] items-start gap-4 max-md:grid-cols-[minmax(0,1fr)_72px]"
              : ""
        }
      >
        {major && !recognition && <Art story={story} className="aspect-[16/9] w-full [container-type:inline-size]" />}
        <div className={recognition ? "border-l-[3px] border-offscript-lime pl-4" : ""}>
          <p className="mono mb-1">
            {kindLabel[story.kind]} · {formatDiscussionAge(story.minutesAgo)} ·{" "}
            <span className={unconfirmed ? "border border-dashed border-current px-1.5 text-offscript-text" : ""}>
              {story.certainty}
            </span>
          </p>
          {story.weight === "minor" ? (
            <h3 className="m-0 text-[18px] font-medium leading-snug">{story.headline}</h3>
          ) : (
            <DisplayText as="h3" className={`!leading-[.92] ${major ? "text-[clamp(34px,5vw,52px)]" : "text-[clamp(24px,3.2vw,32px)]"}`}>
              {story.headline}
            </DisplayText>
          )}
          {open && (
            <div id={panel} className="mt-3 max-w-[56ch]">
              <p className="m-0 text-sm leading-relaxed">{story.detail}</p>
              <p className="mono mt-2">Source: {story.source}. Sample story.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {story.entities.map((entity) => {
                  const active = followedEntities.has(entity.id);
                  return (
                    <ActionButton key={entity.id} active={active} aria-pressed={active} onClick={() => toggleEntityFollow(entity.id)}>
                      {active ? "Following" : "Follow"} {entity.name}
                    </ActionButton>
                  );
                })}
              </div>
            </div>
          )}
          <button
            aria-controls={open ? panel : undefined}
            aria-expanded={open}
            className="mt-3 border-b border-offscript-muted text-sm"
            type="button"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Show less" : "Read more"}
          </button>
        </div>
        {story.weight === "standard" && <Art story={story} className="aspect-[2/3] w-full [container-type:inline-size]" />}
      </div>
    </article>
  );
}
