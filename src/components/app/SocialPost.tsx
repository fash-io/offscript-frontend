"use client";

import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { AuthDialog } from "@/components/overlays/AuthDialog";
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
}: {
  conversation: SocialConversation;
  title?: Title;
  momentum?: number;
  compact?: boolean;
}) {
  const { loggedIn, setLoggedIn } = usePrototypeState();
  const [reacted, setReacted] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [message, setMessage] = useState("");
  const person = communityPeople.find(
    (candidate) => candidate.username === conversation.username,
  );

  const requireAuth = () => {
    if (!loggedIn) {
      setAuthOpen(true);
      return false;
    }
    return true;
  };

  const react = () => {
    if (requireAuth()) setReacted((value) => !value);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage("Link copied");
    } catch {
      setMessage("Copy the link from the address bar");
    }
  };

  const headline = (
    <Link
      className="block max-w-[58ch] text-[clamp(18px,2vw,22px)] font-medium leading-[1.35] tracking-[-.01em] no-underline hover:text-offscript-lime"
      href={`/conversations/${conversation.id}`}
    >
      {conversation.headline}
    </Link>
  );

  return (
    <>
      <article
        className={`grid grid-cols-[44px_minmax(0,1fr)_auto] gap-[14px] border-t border-[#333] py-[20px] ${
          compact ? "" : "max-md:grid-cols-[44px_minmax(0,1fr)]"
        }`}
      >
        <Link
          aria-label={`Open @${conversation.username}`}
          className="no-underline"
          href={`/members/${conversation.username}`}
        >
          <Avatar hue={person?.hue ?? 30} size="large" />
        </Link>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            <Link
              className="text-[14px] font-semibold no-underline"
              href={`/members/${conversation.username}`}
            >
              {person?.name ?? `@${conversation.username}`}
            </Link>
            <span className="mono">
              @{conversation.username} ·{" "}
              {formatDiscussionAge(conversation.minutesAgo)}
            </span>
            {conversation.spoiler && (
              <span className="border border-offscript-lime px-1.5 py-px font-mono text-[11px] text-offscript-lime">
                SPOILERS
              </span>
            )}
          </div>
          {title ? (
            <Link
              className="mono mt-1 flex items-center gap-2 no-underline"
              href={
                title.kind === "Series"
                  ? `/series/${slugify(title.name)}`
                  : `/film/${slugify(title.name)}`
              }
            >
              {title.name} · {title.year}
            </Link>
          ) : (
            <span className="mono mt-1 block">General entertainment</span>
          )}
          <div className="mt-2">
            {conversation.spoiler ? (
              <SpoilerContent
                description={`Spoiler for ${title?.name ?? "this conversation"}`}
              >
                {headline}
              </SpoilerContent>
            ) : (
              headline
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-5 font-mono text-xs text-offscript-muted">
            <button
              aria-pressed={reacted}
              className={`hover:text-offscript-text ${
                reacted ? "text-offscript-lime" : ""
              }`}
              type="button"
              onClick={react}
            >
              ♡ {conversation.replies + (reacted ? 1 : 0)}
            </button>
            <Link
              className="no-underline hover:text-offscript-text"
              href={`/conversations/${conversation.id}`}
            >
              {conversation.replies} replies
            </Link>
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
              +{momentum}% replies today · sample participation
            </p>
          )}
        </div>
        {title && (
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
        )}
      </article>
      {message && (
        <div
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-[100] -translate-x-1/2 rounded-[3px] bg-offscript-lime px-4 py-2 text-sm font-medium text-offscript-background"
        >
          {message}
        </div>
      )}
      {authOpen && (
        <AuthDialog
          mode="join"
          onClose={() => setAuthOpen(false)}
          onSuccess={() => {
            setLoggedIn(true);
            setReacted(true);
            setAuthOpen(false);
          }}
        />
      )}
    </>
  );
}
