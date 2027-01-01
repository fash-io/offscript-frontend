"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { EmptyState } from "@/components/app/EmptyState";
import { SocialPost } from "@/components/app/SocialPost";
import { StoryCard } from "@/components/feed/StoryCard";
import { findTitle, titleHref } from "@/components/feed/titles";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { useCovered } from "@/components/publish/useCovered";
import { usePublishing } from "@/components/publish/Publishing";
import { communityPeople } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { replies, stories } from "@/lib/data/feed";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import { subjectNames } from "@/lib/data/subjects";
import type { SocialConversation } from "@/lib/types/social";

// Following: only what you chose to follow, ordered by latest meaningful activity.
// Likes and other minor interactions never move an entry.
type Item = {
  id: string;
  minutesAgo: number;
  member?: string;
  node: ReactNode;
};

const dayOf = (minutes: number) =>
  minutes < 1440 ? "Today" : minutes < 2880 ? "Yesterday" : "Earlier";
// Per member, per day section, so one busy day cannot bury the rest.
const MEMBER_LIMIT = 3;
const nameOf = (username: string) =>
  communityPeople.find((person) => person.username === username)?.name ??
  `@${username}`;

const meta = "m-0 text-[13px] leading-snug text-offscript-muted";
const link = "no-underline hover:text-offscript-lime";

function MemberLink({ username }: { username: string }) {
  return (
    <Link className={`${link} font-semibold text-offscript-text`} href={`/members/${username}`}>
      {nameOf(username)}
    </Link>
  );
}

function TitleLink({ slug }: { slug: string }) {
  const title = findTitle(slug);
  return title ? (
    <Link className="inline-block py-1 underline underline-offset-4 hover:text-offscript-lime" href={titleHref(title)}>
      {title.name}
    </Link>
  ) : null;
}

const headlineOf = (conversation: SocialConversation) =>
  conversation.spoiler ? "Spoiler discussion" : conversation.headline;

export function FollowingFeed() {
  const { following, followedEntities, followedConversations } =
    usePrototypeState();
  const { items: posts, replies: ownReplies } = usePublishing();
  const covered = useCovered();
  const [now] = useState(() => Date.now());
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const ageOf = (created = now) => Math.max(0, Math.floor((now - created) / 60000));
  const items: Item[] = [];

  for (const post of posts) {
    const minutesAgo = ageOf(post.created);
    items.push({
      id: post.key,
      minutesAgo,
      node: (
        <article className="border-t border-[#333] py-5">
          <p className={meta}>
            Your {post.kind} · {formatDiscussionAge(minutesAgo)}
            {post.primary && ` · ${subjectNames(post.primary, post.focus)}`}
          </p>
          <Link className={`${link} mt-2 line-clamp-3 block text-[18px] leading-snug`} href={`/conversations/${post.key}`}>
            {covered(post) ? "Spoiler, open to reveal." : post.headline || post.body}
          </Link>
        </article>
      ),
    });
  }

  for (const story of stories) {
    const followed = story.entities.filter((item) => followedEntities.has(item.id));
    if (!followed.length) continue;
    // Only explain the connection when the headline doesn't already make it.
    const reason = followed.some((item) => story.headline.includes(item.name))
      ? ""
      : `You follow ${followed[0].name}`;
    items.push({
      id: story.id,
      minutesAgo: story.minutesAgo,
      node: <StoryCard story={story} reason={reason} quiet linked />,
    });
  }

  for (const reply of replies) {
    const conversation = allConversations.find(
      (item) => item.id === reply.conversationId,
    );
    // Followed conversations carry their replies in their own entry.
    if (
      !conversation ||
      !following.has(reply.username) ||
      followedConversations.has(conversation.id)
    )
      continue;
    items.push({
      id: reply.id,
      minutesAgo: reply.minutesAgo,
      member: reply.username,
      node: (
        <article className="border-t border-[#333] py-5">
          <p className={meta}>
            <MemberLink username={reply.username} /> replied{" "}
            {conversation.username === reply.username ? (
              "in their conversation"
            ) : (
              <>
                to <MemberLink username={conversation.username} />
              </>
            )}{" "}
            · {formatDiscussionAge(reply.minutesAgo)}
          </p>
          <blockquote className="m-0 mt-2 border-l border-offscript-muted pl-3 text-[17px] leading-snug">
            {conversation.spoiler
              ? "Reply hidden: spoiler discussion"
              : reply.text}
          </blockquote>
          <Link className={`${link} mt-3 block text-[15px] font-medium`} href={`/conversations/${conversation.id}`}>
            {headlineOf(conversation)}
          </Link>
          <p className={`${meta} mt-1`}>
            <TitleLink slug={conversation.titleSlug} />
            {reply.responses > 0 && ` · ${reply.responses} responses`}
          </p>
        </article>
      ),
    });
  }

  for (const conversation of allConversations) {
    const href = `/conversations/${conversation.id}`;
    if (followedConversations.has(conversation.id)) {
      const mine = ownReplies.filter((reply) => reply.post === conversation.id);
      const fresh = [
        ...replies.filter((reply) => reply.conversationId === conversation.id),
        ...mine.map((reply) => ({
          username: "",
          text: reply.spoiler ? "" : reply.body,
          minutesAgo: ageOf(reply.created),
        })),
      ].sort((a, b) => a.minutesAgo - b.minutesAgo)[0];
      const minutesAgo = fresh?.minutesAgo ?? conversation.minutesAgo;
      items.push({
        id: `followed-${conversation.id}`,
        minutesAgo,
        node: (
          <article className="my-3 bg-offscript-surface p-4">
            <p className={meta}>Following this conversation</p>
            <Link className={`${link} mt-2 block text-[18px] font-medium leading-snug`} href={href}>
              {headlineOf(conversation)}
            </Link>
            {fresh?.text && !conversation.spoiler && (
              <p className="m-0 mt-2 line-clamp-2 text-sm text-offscript-muted">
                {fresh.username ? <MemberLink username={fresh.username} /> : "You"}
                : {fresh.text}
              </p>
            )}
            <p className={`${meta} mt-2`}>
              <TitleLink slug={conversation.titleSlug} /> ·{" "}
              {conversation.replies + mine.length} replies ·{" "}
              {fresh ? "updated " : ""}
              {formatDiscussionAge(minutesAgo)}
            </p>
          </article>
        ),
      });
    } else if (following.has(conversation.username)) {
      items.push({
        id: conversation.id,
        minutesAgo: conversation.minutesAgo,
        member: conversation.username,
        node: conversation.spoiler ? (
          <article className="border-t border-[#333] py-5">
            <p className={meta}>
              <MemberLink username={conversation.username} /> ·{" "}
              {formatDiscussionAge(conversation.minutesAgo)}
            </p>
            <Link className={`${link} mt-2 block text-[15px]`} href={href}>
              Started a spoiler discussion
            </Link>
            <p className={`${meta} mt-1`}>
              <TitleLink slug={conversation.titleSlug} /> ·{" "}
              {conversation.scope ?? "Whole series"} · {conversation.replies}{" "}
              replies
            </p>
          </article>
        ) : (
          <div className="border-t border-[#333] pt-1">
            <SocialPost
              compact
              conversation={conversation}
              title={findTitle(conversation.titleSlug)}
            />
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
        {item.node}
        {lastOfDay &&
          [...hidden]
            .filter(([slot]) => slot.startsWith(`${day}|`))
            .map(([slot, count]) => {
              const username = slot.split("|")[1];
              const open = expanded.has(slot);
              return (
                <button
                  aria-expanded={open}
                  className="block min-h-11 w-full py-3 text-left text-sm text-offscript-muted underline"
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
                    ? `Show less from ${nameOf(username)}`
                    : `Show ${count} more from ${nameOf(username)}`}
                </button>
              );
            })}
      </div>
    );
  });
}
