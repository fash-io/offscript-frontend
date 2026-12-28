"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/app/EmptyState";
import { SocialPost } from "@/components/app/SocialPost";
import { StoryCard } from "@/components/feed/StoryCard";
import { findTitle } from "@/components/feed/titles";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { allConversations } from "@/lib/data/conversation-directory";
import { stories } from "@/lib/data/feed";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

// Following: only what you chose to follow, newest first.
type Item = { id: string; minutesAgo: number; node: ReactNode };

const dayOf = (minutes: number) => (minutes < 1440 ? "Today" : minutes < 2880 ? "Yesterday" : "Earlier");

export function FollowingFeed() {
  const { following, followedEntities, followedConversations } = usePrototypeState();
  const items: Item[] = [];

  for (const story of stories) {
    const entity = story.entities.find((item) => followedEntities.has(item.id));
    if (!entity) continue;
    const reason =
      entity.type === "film" ? `From a film you follow: ${entity.name}`
      : entity.type === "series" ? `From a show you follow: ${entity.name}`
      : `Because you follow ${entity.name}`;
    items.push({ id: story.id, minutesAgo: story.minutesAgo, node: <StoryCard story={story} reason={reason} /> });
  }

  // At most three recent posts per member, so one busy person cannot bury everything else.
  const perMember = new Map<string, number>();
  const seen = new Set<string>();
  for (const conversation of [...allConversations].sort((a, b) => a.minutesAgo - b.minutesAgo)) {
    if (followedConversations.has(conversation.id)) {
      items.push({
        id: `replies-${conversation.id}`,
        minutesAgo: conversation.minutesAgo,
        node: (
          <article className="my-3 bg-offscript-surface p-4">
            <p className="mono mb-2 text-offscript-lime">A conversation you follow</p>
            <Link className="block text-[18px] font-medium leading-snug no-underline hover:text-offscript-lime" href={`/conversations/${conversation.id}`}>
              {conversation.spoiler ? "Spoiler discussion" : conversation.headline}
            </Link>
            <p className="mono mt-2">{conversation.replies} replies · active {formatDiscussionAge(conversation.minutesAgo)}</p>
          </article>
        ),
      });
    } else if (following.has(conversation.username) && !conversation.spoiler && !seen.has(conversation.headline) && (perMember.get(conversation.username) ?? 0) < 3) {
      seen.add(conversation.headline);
      perMember.set(conversation.username, (perMember.get(conversation.username) ?? 0) + 1);
      items.push({
        id: conversation.id,
        minutesAgo: conversation.minutesAgo,
        node: (
          <div className="border-t border-[#333] pt-4">
            <p className="mono text-offscript-lime">Because you follow @{conversation.username}</p>
            <SocialPost conversation={conversation} title={findTitle(conversation.titleSlug)} />
          </div>
        ),
      });
    }
  }

  if (!items.length) {
    return (
      <EmptyState
        eyebrow="Following"
        title="Nothing followed yet."
        actions={<Link className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm no-underline" href="/explore/people">Find people</Link>}
      >
        Follow people, films, shows or conversations and their activity lands here.
      </EmptyState>
    );
  }

  items.sort((a, b) => a.minutesAgo - b.minutesAgo);

  return items.map((item, index) => (
    <div key={item.id}>
      {(index === 0 || dayOf(items[index - 1].minutesAgo) !== dayOf(item.minutesAgo)) && (
        <h2 className="mt-6 font-display text-[28px] font-black uppercase [font-stretch:62%] first:mt-0">{dayOf(item.minutesAgo)}</h2>
      )}
      {item.node}
    </div>
  ));
}
