"use client";

import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { SpoilerContent } from "@/components/app/SpoilerContent";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { communityPeople } from "@/lib/data/community";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import type { SocialConversation } from "@/lib/types/social";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

export function SocialPost({
  conversation,
  title,
  momentum,
  compact = false,
  excerpt,
  context,
  action,
  replyCount = conversation.replies,
  onConversationOpen,
  onTitleSelect,
}: {
  conversation: SocialConversation;
  title?: Title;
  momentum?: number;
  compact?: boolean;
  excerpt?: string;
  context?: string;
  /** What the author did, for feeds that mix kinds of activity. */
  action?: string;
  replyCount?: number;
  onConversationOpen?: () => void;
  onTitleSelect?: () => void;
}) {
  const { requireAuth } = usePrototypeState();
  const [reacted, setReacted] = useState(false);
  const [message, setMessage] = useState("");
  const person = communityPeople.find(
    (candidate) => candidate.username === conversation.username,
  );
  const avatarInitials = (person?.name ?? conversation.username)
    .split(/[ ._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const react = () => {
    requireAuth("React to this conversation", () =>
      setReacted((value) => !value),
    );
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage("Link copied");
    } catch {
      setMessage("Copy the link from the address bar");
    }
  };

  const headlineClass =
    "block max-w-[58ch] text-left text-[clamp(18px,2vw,22px)] font-medium leading-[1.35] tracking-[-.01em] no-underline hover:text-offscript-lime";
  const headline = conversation.spoiler ? (
    <SpoilerContent
      description={`Spoiler for ${title?.name ?? "this conversation"}`}
    >
      <span className={headlineClass}>{conversation.headline}</span>
    </SpoilerContent>
  ) : onConversationOpen ? (
    <button
      className={headlineClass}
      type="button"
      onClick={onConversationOpen}
    >
      {conversation.headline}
    </button>
  ) : (
    <Link className={headlineClass} href={`/conversations/${conversation.id}`}>
      {conversation.headline}
    </Link>
  );
  const poster = title ? (
    onTitleSelect ? (
      <button
        aria-label={`Quick view: ${title.name}`}
        className="block w-[52px] text-left max-md:hidden"
        type="button"
        onClick={onTitleSelect}
      >
        <Artwork title={title} variant={title.shape} />
      </button>
    ) : (
      <Link
        aria-label={`Open ${title.name}`}
        className="block w-[52px] max-md:hidden"
        href={
          title.kind === "Series"
            ? `/series/${slugify(title.name)}`
            : `/film/${slugify(title.name)}`
        }
      >
        <Artwork title={title} variant={title.shape} />
      </Link>
    )
  ) : null;

  return (
    <>
      <article
        className={`grid grid-cols-[52px_minmax(0,1fr)_52px] items-start gap-[14px] ${
          compact ? "py-3" : "py-5"
        } max-md:grid-cols-[52px_minmax(0,1fr)]`}
      >
        <Link
          aria-label={`Open @${conversation.username}`}
          className="no-underline"
          href={`/members/${conversation.username}`}
        >
          <Avatar
            hue={person?.hue ?? 30}
            initials={avatarInitials}
            size="medium"
          />
        </Link>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            <Link
              className="text-[14px] font-semibold no-underline"
              href={`/members/${conversation.username}`}
            >
              {person?.name ?? `@${conversation.username}`}
            </Link>
            <span className="meta">
              {action && `${action} · `}
              {formatDiscussionAge(conversation.minutesAgo)}
            </span>
          </div>
          {title ? (
            <Link
              className="meta mt-1 flex items-center gap-2 no-underline"
              href={
                title.kind === "Series"
                  ? `/series/${slugify(title.name)}`
                  : `/film/${slugify(title.name)}`
              }
            >
              {title.name} · {title.year}
            </Link>
          ) : (
            <span className="meta mt-1 block">General entertainment</span>
          )}
          <div className="mt-2">{headline}</div>
          {excerpt && !conversation.spoiler && (
            <p className="m-0 mt-1.5 line-clamp-2 max-w-[58ch] text-sm text-offscript-muted">
              {excerpt}
            </p>
          )}
          {context && <p className="meta mt-1.5">{context}</p>}
          <div className="meta mt-2 flex flex-wrap gap-5">
            <button
              aria-pressed={reacted}
              className={`md:hover:text-offscript-text ${
                reacted ? "text-offscript-lime" : ""
              }`}
              type="button"
              onClick={react}
            >
              {reacted ? "♥ Liked" : "♡ Like"}
            </button>
            {onConversationOpen ? (
              <button
                className="hover:text-offscript-text"
                type="button"
                onClick={onConversationOpen}
              >
                {replyCount} replies
              </button>
            ) : (
              <Link
                className="no-underline hover:text-offscript-text"
                href={`/conversations/${conversation.id}`}
              >
                {replyCount} replies
              </Link>
            )}
            <button
              className="hover:text-offscript-text"
              type="button"
              onClick={share}
            >
              Share
            </button>
          </div>
          {momentum !== undefined && (
            <p className="mono mt-2 text-offscript-lime">
              +{momentum}% replies today
            </p>
          )}
        </div>
        {poster}
      </article>
      {message && (
        <div
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-[100] -translate-x-1/2 rounded-[3px] bg-offscript-lime px-4 py-2 text-sm font-medium text-offscript-background"
        >
          {message}
        </div>
      )}
    </>
  );
}
