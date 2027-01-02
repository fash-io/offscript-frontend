"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Artwork } from "@/components/media/Artwork";
import { findTitle } from "@/components/feed/titles";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { DisplayText } from "@/components/shared/DisplayText";
import { ActionButton } from "@/components/shared/ActionButton";
import { entityHref, type Story } from "@/lib/data/feed";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

const kindLabel = {
  recognition: "Awards",
  industry: "Industry",
  title: "Title update",
} as const;

function Art({ story, className }: { story: Story; className: string }) {
  const title = story.titleSlug ? findTitle(story.titleSlug) : undefined;
  if (title) {
    return (
      <span
        aria-hidden="true"
        className={`relative block overflow-hidden ${className}`}
      >
        <Artwork
          title={title}
          variant={story.weight === "major" ? "l" : "p"}
          preferStill={story.weight === "major"}
        />
      </span>
    );
  }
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
export function StoryCard({
  story,
  reason,
  decorativeArt = false,
  linked = false,
  ranked = false,
}: {
  story: Story;
  reason: string;
  decorativeArt?: boolean;
  /** Headline and artwork open the story page, and the people and titles in it are links. */
  linked?: boolean;
  /** Sizes the card by the story’s weight, and leaves dividers to the feed. */
  ranked?: boolean;
}) {
  const { followedEntities, toggleEntityFollow } = usePrototypeState();
  const [open, setOpen] = useState(false);
  const panel = useId();
  const major = story.weight === "major";
  const recognition = story.kind === "recognition";
  const unconfirmed = story.certainty !== "Confirmed";
  const toggle = () => setOpen((value) => !value);
  // Invented stories have no imagery, so their lead layout is text-first.
  const leadArt = major && !recognition && Boolean(story.titleSlug);
  // Smaller updates read as editorial lines rather than feature cards.
  const brief = ranked && !leadArt && !recognition;
  const href = `/news/${story.id}`;
  const headlineClass = "text-left hover:text-offscript-lime";
  const headline = (className: string) =>
    linked ? (
      <Link className={`${className} no-underline`} href={href}>
        {story.headline}
      </Link>
    ) : (
      <button
        aria-controls={open ? panel : undefined}
        aria-expanded={open}
        className={className}
        type="button"
        onClick={toggle}
      >
        {story.headline}
      </button>
    );
  const art = (className: string) => {
    const image = <Art story={story} className={className} />;
    if (linked)
      return (
        <Link
          aria-hidden="true"
          className="block no-underline"
          href={href}
          tabIndex={-1}
        >
          {image}
        </Link>
      );
    return (
      <div
        className={decorativeArt ? "" : "cursor-pointer"}
        onClick={decorativeArt ? undefined : toggle}
      >
        {image}
      </div>
    );
  };

  return (
    <article
      className={
        ranked
          ? major
            ? "py-7"
            : "py-4"
          : `border-t border-[#333] ${major ? "py-7" : "py-5"}`
      }
    >
      {reason && <p className="meta m-0 mb-2">{reason}</p>}
      <div
        className={
          major
            ? "grid gap-4"
            : story.weight === "standard"
              ? `grid items-start gap-4 ${brief ? "grid-cols-[minmax(0,1fr)_64px]" : "grid-cols-[minmax(0,1fr)_96px] max-md:grid-cols-[minmax(0,1fr)_72px]"}`
              : ""
        }
      >
        {leadArt && art("aspect-[16/9] w-full [container-type:inline-size]")}
        <div
          className={
            recognition ? "border-l-[3px] border-offscript-lime pl-4" : ""
          }
        >
          <p className="meta m-0 mb-1.5">
            {kindLabel[story.kind]} · {formatDiscussionAge(story.minutesAgo)}
            {unconfirmed && (
              <span className="ml-2 border border-dashed border-current px-1.5 text-offscript-text">
                {story.certainty}
              </span>
            )}
          </p>
          {story.weight === "minor" || brief ? (
            <h3
              className={`m-0 font-semibold leading-snug ${story.weight === "minor" ? "text-[16px]" : "text-[19px]"}`}
            >
              {headline(headlineClass)}
            </h3>
          ) : (
            <DisplayText
              as="h3"
              className={`!leading-[.92] ${ranked ? "text-[clamp(28px,3.6vw,38px)]" : major ? "text-[clamp(34px,5vw,52px)]" : "text-[clamp(24px,3.2vw,32px)]"}`}
            >
              {headline(
                `${headlineClass} uppercase [font:inherit] [letter-spacing:inherit]`,
              )}
            </DisplayText>
          )}
          {open && (
            <div
              id={panel}
              className="mt-3 max-w-[56ch] border-l border-[#444] bg-offscript-surface p-4"
            >
              <p className="m-0 text-sm leading-relaxed">{story.detail}</p>
              <p className="meta mt-2">
                Source: {story.source}.{story.real ? "" : " Sample story."}
              </p>
              {story.conversationId && (
                <Link
                  className="mt-2 inline-block text-sm text-offscript-lime"
                  href={`/conversations/${story.conversationId}`}
                >
                  Join the related conversation
                </Link>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {story.entities.map((entity) => {
                  const active = followedEntities.has(entity.id);
                  return (
                    <ActionButton
                      key={entity.id}
                      active={active}
                      aria-pressed={active}
                      onClick={() => toggleEntityFollow(entity.id)}
                    >
                      {active ? "Following" : "Follow"} {entity.name}
                    </ActionButton>
                  );
                })}
              </div>
            </div>
          )}
          {linked ? (
            ranked && story.weight === "minor" ? null : (
              <p className="m-0 mt-2 flex flex-wrap items-center gap-x-4 text-sm">
                {story.entities.map((entity) => (
                  <Link
                    key={entity.id}
                    className="py-1.5 text-offscript-muted underline underline-offset-4 hover:text-offscript-lime"
                    href={entityHref(entity)}
                  >
                    {entity.name}
                  </Link>
                ))}
                {!brief && (
                  <Link className="ml-auto py-1.5" href={href}>
                    Read story
                  </Link>
                )}
              </p>
            )
          ) : (
            <button
              aria-controls={open ? panel : undefined}
              aria-expanded={open}
              className="mt-3 border-b border-offscript-muted text-sm"
              type="button"
              onClick={toggle}
            >
              {open ? "Show less" : "Read more"}
            </button>
          )}
        </div>
        {story.weight === "standard" &&
          art("aspect-[2/3] w-full [container-type:inline-size]")}
      </div>
    </article>
  );
}
