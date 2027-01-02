"use client";

import { profileExtras } from "@/lib/data/industry-profile";
import { slugify } from "@/lib/utils/slug";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { EmptyState } from "@/components/app/EmptyState";
import { SocialPost } from "@/components/app/SocialPost";
import { ActivityRow, nameOf } from "@/components/feed/ActivityRow";
import {
  sampleThoughts,
  SampleThought,
} from "@/components/publish/SampleActivity";
import { StoryCard } from "@/components/feed/StoryCard";
import { findTitle, titleHref } from "@/components/feed/titles";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { usePublishing } from "@/components/publish/Publishing";
import { allConversations } from "@/lib/data/conversation-directory";
import { replies, stories } from "@/lib/data/feed";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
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
const meta = "meta m-0";
const link = "no-underline hover:text-offscript-lime";

function MemberLink({ username }: { username: string }) {
  return (
    <Link
      className={`${link} font-semibold text-offscript-text`}
      href={`/members/${username}`}
    >
      {nameOf(username)}
    </Link>
  );
}

function TitleLink({ slug }: { slug: string }) {
  const title = findTitle(slug);
  return title ? (
    <Link
      className="inline-block py-1 underline underline-offset-4 hover:text-offscript-lime"
      href={titleHref(title)}
    >
      {title.name}
    </Link>
  ) : null;
}

const headlineOf = (conversation: SocialConversation) =>
  conversation.spoiler ? "Spoiler discussion" : conversation.headline;

export function FollowingFeed() {
  const { following, followedEntities, followedConversations } =
    usePrototypeState();
  const { replies: ownReplies } = usePublishing();
  const [now] = useState(() => Date.now());
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const ageOf = (created = now) =>
    Math.max(0, Math.floor((now - created) / 60000));
  const items: Item[] = [];

  for (const story of stories) {
    const followed = story.entities.filter((item) =>
      followedEntities.has(item.id),
    );
    if (!followed.length) continue;
    // Only explain the connection when the headline doesn't already make it.
    const reason = followed.some((item) => story.headline.includes(item.name))
      ? ""
      : `You follow ${followed[0].name}`;
    items.push({
      id: story.id,
      minutesAgo: story.minutesAgo,
      node: <StoryCard story={story} reason={reason} linked />,
    });
  }

  // Confirmed projects and conversations for followed industry people.
  const peopleSlugs = new Set<string>();
  for (const name of following) {
    const profile = profileExtras[slugify(name)];
    if (!profile) continue;
    profile.credits?.forEach((credit) => peopleSlugs.add(slugify(credit.name)));
    profile.upcoming?.forEach((project) =>
      items.push({
        id: `${name}-${project.name}`,
        minutesAgo: 60 * 24,
        node: (
          <div className="border-t border-[#333] py-4">
            <p className={meta}>Upcoming from {name}</p>
            <Link className={`${link} mt-1 block`} href={`/people/${slugify(name)}`}>
              {project.name} · {project.detail}
            </Link>
          </div>
        ),
      }),
    );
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
        <div className="border-t border-[#333]">
          <ActivityRow
            light
            username={reply.username}
            minutesAgo={reply.minutesAgo}
            action={
              conversation.username === reply.username ? (
                "added to their conversation"
              ) : (
                <>
                  replied to <MemberLink username={conversation.username} />
                </>
              )
            }
          >
            <blockquote className="m-0 mt-2 border-l border-offscript-muted pl-3 text-[16px] leading-snug">
              {conversation.spoiler
                ? "Reply hidden: spoiler discussion"
                : reply.text}
            </blockquote>
            <Link
              className={`${link} meta mt-2 block`}
              href={`/conversations/${conversation.id}`}
            >
              In: {headlineOf(conversation)}
            </Link>
            <p className={`${meta} mt-1`}>
              <TitleLink slug={conversation.titleSlug} />
              {reply.responses > 0 && ` · ${reply.responses} responses`}
            </p>
          </ActivityRow>
        </div>
      ),
    });
  }

  for (const thought of sampleThoughts) {
    if (!following.has(thought.username)) continue;
    items.push({
      id: thought.key,
      minutesAgo: thought.minutesAgo,
      member: thought.username,
      node: (
        <div className="border-t border-[#333]">
          <SampleThought thought={thought} />
        </div>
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
            <Link
              className={`${link} mt-2 block text-[18px] font-medium leading-snug`}
              href={href}
            >
              {headlineOf(conversation)}
            </Link>
            {fresh?.text && !conversation.spoiler && (
              <p className="m-0 mt-2 line-clamp-2 text-sm text-offscript-muted">
                {fresh.username ? (
                  <MemberLink username={fresh.username} />
                ) : (
                  "You"
                )}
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
    } else if (following.has(conversation.username) || peopleSlugs.has(conversation.titleSlug)) {
      items.push({
        id: conversation.id,
        minutesAgo: conversation.minutesAgo,
        member: conversation.username,
        node: conversation.spoiler ? (
          <div className="border-t border-[#333]">
            <ActivityRow
              username={conversation.username}
              minutesAgo={conversation.minutesAgo}
              action="started a conversation"
            >
              <Link
                className={`${link} mt-2 block text-[18px] font-medium`}
                href={href}
              >
                Spoiler discussion
              </Link>
              <p className={`${meta} mt-1`}>
                <TitleLink slug={conversation.titleSlug} /> ·{" "}
                {conversation.scope ?? "Whole series"} · {conversation.replies}{" "}
                replies
              </p>
            </ActivityRow>
          </div>
        ) : (
          <div className="border-t border-[#333] pt-1">
            <SocialPost
              compact
              action="started a conversation"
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

  // Each control stays after the member’s last always-visible entry, so the
  // extra activity opens right where it was asked for, in time order.
  const anchors = new Map<string, string>();
  const seenPerSlot = new Map<string, number>();
  for (const item of items) {
    if (!item.member) continue;
    const slot = `${dayOf(item.minutesAgo)}|${item.member}`;
    const count = (seenPerSlot.get(slot) ?? 0) + 1;
    seenPerSlot.set(slot, count);
    if (count === MEMBER_LIMIT && hidden.has(slot)) anchors.set(item.id, slot);
  }

  return shown.map((item, index) => {
    const day = dayOf(item.minutesAgo);
    const newDay = index === 0 || dayOf(shown[index - 1].minutesAgo) !== day;
    const slot = anchors.get(item.id);
    const username = slot?.split("|")[1] ?? "";
    const open = slot ? expanded.has(slot) : false;
    return (
      <div key={item.id} data-entry={item.minutesAgo}>
        {newDay && (
          <h2 className="mt-6 font-display text-[28px] font-black uppercase [font-stretch:62%] first:mt-0">
            {day}
          </h2>
        )}
        {item.node}
        {slot && (
          <button
            aria-expanded={open}
            className="block min-h-11 w-full py-2 pl-[66px] text-left text-sm text-offscript-muted underline"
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
              : `Show ${hidden.get(slot)} more from ${nameOf(username)}`}
          </button>
        )}
      </div>
    );
  });
}
