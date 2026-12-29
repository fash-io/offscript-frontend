"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { EmptyState } from "@/components/app/EmptyState";
import { SocialPost } from "@/components/app/SocialPost";
import { StoryCard } from "@/components/feed/StoryCard";
import { findTitle } from "@/components/feed/titles";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { communityPeople } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { replies, stories } from "@/lib/data/feed";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

// Following: only what you chose to follow, newest first.
type Item = {
  id: string;
  minutesAgo: number;
  key: string;
  reason: string;
  member?: string;
  node: (quiet: boolean) => ReactNode;
};

const dayOf = (minutes: number) =>
  minutes < 1440 ? "Today" : minutes < 2880 ? "Yesterday" : "Earlier";
// Per member, per day section, so one busy day cannot bury the rest.
const MEMBER_LIMIT = 3;
const nameOf = (username: string) =>
  communityPeople.find((person) => person.username === username)?.name ??
  `@${username}`;

function Label({ reason, quiet }: { reason: string; quiet: boolean }) {
  return (
    <p className={`mono ${quiet ? "" : "text-offscript-lime"}`}>{reason}</p>
  );
}

export function FollowingFeed() {
  const { following, followedEntities, followedConversations } =
    usePrototypeState();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const items: Item[] = [];

  for (const story of stories) {
    const entity = story.entities.find((item) => followedEntities.has(item.id));
    if (!entity) continue;
    const reason =
      entity.type === "film"
        ? `From a film you follow: ${entity.name}`
        : entity.type === "series"
          ? `From a show you follow: ${entity.name}`
          : `Because you follow ${entity.name}`;
    items.push({
      id: story.id,
      minutesAgo: story.minutesAgo,
      key: entity.id,
      reason,
      node: (quiet) => (
        <StoryCard story={story} reason={reason} quiet={quiet} />
      ),
    });
  }

  for (const reply of replies) {
    const conversation = allConversations.find(
      (item) => item.id === reply.conversationId,
    );
    if (
      !conversation ||
      !following.has(reply.username) ||
      followedConversations.has(conversation.id)
    )
      continue;
    const reason = `Because you follow @${reply.username}`;
    items.push({
      id: reply.id,
      minutesAgo: reply.minutesAgo,
      key: reply.username,
      reason,
      member: reply.username,
      node: (quiet) => (
        <article className="border-t border-[#333] py-5">
          <Label reason={reason} quiet={quiet} />
          <p className="mono mt-2">
            {nameOf(reply.username)} replied ·{" "}
            {formatDiscussionAge(reply.minutesAgo)}
          </p>
          <blockquote className="m-0 mt-2 border-l border-offscript-muted pl-3 text-[17px] leading-snug">
            {conversation.spoiler
              ? "Reply hidden: spoiler discussion"
              : reply.text}
          </blockquote>
          <Link
            className="mt-3 block text-sm text-offscript-muted no-underline hover:text-offscript-lime"
            href={`/conversations/${conversation.id}`}
          >
            On {nameOf(conversation.username)}’s conversation:{" "}
            <span className="text-offscript-text">
              {conversation.spoiler
                ? "Spoiler discussion"
                : conversation.headline}
            </span>
          </Link>
          <p className="mono mt-2">{reply.responses} responses to this reply</p>
        </article>
      ),
    });
  }

  for (const conversation of allConversations) {
    if (followedConversations.has(conversation.id)) {
      const fresh = replies
        .filter((reply) => reply.conversationId === conversation.id)
        .sort((a, b) => a.minutesAgo - b.minutesAgo)[0];
      const minutesAgo = fresh?.minutesAgo ?? conversation.minutesAgo;
      items.push({
        id: `followed-${conversation.id}`,
        minutesAgo,
        key: conversation.id,
        reason: "A conversation you follow",
        node: (quiet) => (
          <article className="my-3 bg-offscript-surface p-4">
            <Label reason="A conversation you follow" quiet={quiet} />
            <Link
              className="mt-2 block text-[18px] font-medium leading-snug no-underline hover:text-offscript-lime"
              href={`/conversations/${conversation.id}`}
            >
              {conversation.spoiler
                ? "Spoiler discussion"
                : conversation.headline}
            </Link>
            {fresh && !conversation.spoiler && (
              <p className="m-0 mt-2 line-clamp-2 text-sm text-offscript-muted">
                {nameOf(fresh.username)}: {fresh.text}
              </p>
            )}
            <p className="mono mt-2">
              {fresh ? "Notable contribution" : "Last activity"} ·{" "}
              {formatDiscussionAge(minutesAgo)} · {conversation.replies} replies
            </p>
          </article>
        ),
      });
    } else if (following.has(conversation.username)) {
      const reason = `Because you follow @${conversation.username}`;
      items.push({
        id: conversation.id,
        minutesAgo: conversation.minutesAgo,
        key: conversation.username,
        reason,
        member: conversation.username,
        node: (quiet) => (
          <div className="border-t border-[#333] pt-4">
            <Label reason={reason} quiet={quiet} />
            {conversation.spoiler ? (
              <Link
                className="block py-2 pb-4 text-[15px] no-underline hover:text-offscript-lime"
                href={`/conversations/${conversation.id}`}
              >
                Started a spoiler discussion on{" "}
                {findTitle(conversation.titleSlug)?.name}
                <span className="mono mt-1 block">
                  {conversation.scope ?? "Whole series"} ·{" "}
                  {conversation.replies} replies ·{" "}
                  {formatDiscussionAge(conversation.minutesAgo)}
                </span>
              </Link>
            ) : (
              <>
                <p className="mono mt-2">Started a conversation</p>
                <SocialPost
                  compact
                  conversation={conversation}
                  title={findTitle(conversation.titleSlug)}
                />
              </>
            )}
          </div>
        ),
      });
    }
  }

  items.sort((a, b) => a.minutesAgo - b.minutesAgo);
  const counts = new Map<string, number>();
  const hidden = new Map<string, number>();
  const shown = items.filter((item) => {
    if (!item.member) return true;
    const slot = `${dayOf(item.minutesAgo)}|${item.member}`;
    const count = (counts.get(slot) ?? 0) + 1;
    counts.set(slot, count);
    if (count > MEMBER_LIMIT) hidden.set(slot, count - MEMBER_LIMIT);
    return count <= MEMBER_LIMIT || expanded.has(slot);
  });

  if (!items.length) {
    return (
      <EmptyState
        eyebrow="Following"
        title="Nothing followed yet."
        actions={
          <Link
            className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm no-underline"
            href="/explore/people"
          >
            Find people
          </Link>
        }
      >
        Follow people, films, shows or conversations and their activity lands
        here.
      </EmptyState>
    );
  }

  return shown.map((item, index) => {
    const day = dayOf(item.minutesAgo);
    const newDay = index === 0 || dayOf(shown[index - 1].minutesAgo) !== day;
    const lastOfDay =
      index === shown.length - 1 || dayOf(shown[index + 1].minutesAgo) !== day;
    return (
      <div key={item.id}>
        {newDay && (
          <h2 className="mt-6 font-display text-[28px] font-black uppercase [font-stretch:62%] first:mt-0">
            {day}
          </h2>
        )}
        {item.node(!newDay && shown[index - 1].key === item.key)}
        {lastOfDay &&
          [...hidden]
            .filter(([slot]) => slot.startsWith(`${day}|`))
            .map(([slot, count]) => {
              const username = slot.split("|")[1];
              const open = expanded.has(slot);
              return (
                <button
                  aria-expanded={open}
                  className="mono block w-full py-3 text-left underline"
                  key={slot}
                  type="button"
                  onClick={() =>
                    setExpanded((current) => {
                      const next = new Set(current);
                      if (next.has(slot)) next.delete(slot);
                      else next.add(slot);
                      return next;
                    })
                  }
                >
                  {open
                    ? `Show less from @${username}`
                    : `Show ${count} more from @${username}`}
                </button>
              );
            })}
      </div>
    );
  });
}
