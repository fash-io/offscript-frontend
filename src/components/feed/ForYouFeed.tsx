"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTasteTwin } from "@/hooks/useTasteTwin";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { FollowButton } from "@/components/app/FollowButton";
import { SocialPost } from "@/components/app/SocialPost";
import { StoryCard } from "@/components/feed/StoryCard";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { socialConversations, YOUR_WATCHED_TITLES } from "@/lib/data/community";
import { excerpts, replies, stories } from "@/lib/data/feed";
import { nameOf } from "@/components/feed/ActivityRow";
import { findTitle, titleHref } from "@/components/feed/titles";
import {
  sampleThoughts,
  SampleThought,
} from "@/components/publish/SampleActivity";
import { titleGenres } from "@/lib/data/genres";

// For You: candidates are scored on relevance, then ordered so neighbours sit well together.
type Candidate = {
  id: string;
  score: number;
  subject: string;
  member?: string;
  talk?: boolean;
  /** A lead story: two never want to sit together. */
  large?: boolean;
  /** Editorial modules are set apart by space instead of a rule. */
  open?: boolean;
  node: ReactNode;
};

// News is part of discovery, but community activity comes first.
const weightScore = { major: 4, standard: 2, minor: 0.5 };
// Popularity is logarithmic and capped below the relevance bonuses.
const buzz = (replyCount: number) => Math.min(2, Math.log10(replyCount + 1));
// Only the strongest conversations compete, so the feed is not a directory.
const CONVERSATION_POOL = 6;

function compose(candidates: Candidate[]) {
  const pool = [...candidates];
  const result: Candidate[] = [];
  const members = new Map<string, number>();
  while (pool.length) {
    const recent = result.slice(-2);
    const inRun = recent.length === 2 && recent.every((item) => item.talk);
    const value = (item: Candidate) =>
      item.score +
      // The feed opens on someone from the community.
      (!result.length && item.talk ? 10 : 0) -
      (recent.some((other) => other.subject === item.subject) ? 6 : 0) -
      (item.talk && recent.at(-1)?.talk ? 1.5 : 0) -
      (item.large && recent.at(-1)?.large ? 3 : 0) -
      (item.member && recent.some((other) => other.member === item.member)
        ? 4
        : 0) -
      (item.id.startsWith("feature") &&
      recent.some((other) => other.id.startsWith("feature"))
        ? 6
        : 0);
    pool.sort((a, b) => value(b) - value(a));
    // Never a third conversation in a row; leftovers are dropped.
    const index = inRun ? pool.findIndex((item) => !item.talk) : 0;
    if (index < 0) break;
    const [next] = pool.splice(index, 1);
    if (next.member) {
      const count = members.get(next.member) ?? 0;
      if (count >= 2) continue;
      members.set(next.member, count + 1);
    }
    result.push(next);
  }
  return result;
}

// A line from the conversation itself, where there is one.
function latestReply(id: string) {
  const reply = replies
    .filter((item) => item.conversationId === id)
    .sort((a, b) => a.minutesAgo - b.minutesAgo)[0];
  return reply && `${nameOf(reply.username)}: ${reply.text}`;
}

export function ForYouFeed() {
  const {
    followedEntities,
    following,
    followedConversations,
    titles: actions,
  } = usePrototypeState();
  const twin = useTasteTwin(following);
  const watched = (slug?: string) =>
    Boolean(slug && YOUR_WATCHED_TITLES.includes(slug));
  // Interests come from the genres of what the member has watched or kept.
  const kept = [...actions.liked, ...actions.watchlist, ...actions.watched];
  const interests = new Set(
    [...YOUR_WATCHED_TITLES, ...kept].flatMap(
      (slug) => titleGenres[slug] ?? [],
    ),
  );
  const affinity = (slug?: string) => {
    if (!slug) return 0;
    if (actions.disliked.has(slug)) return -4;
    const genre = titleGenres[slug]?.some((item) => interests.has(item));
    return (kept.includes(slug) ? 2 : 0) + (genre ? 0.5 : 0);
  };
  const candidates: Candidate[] = [];

  for (const story of stories) {
    if (story.certainty === "Speculation" || story.certainty === "Rumour")
      continue;
    const entity = story.entities.find((item) => followedEntities.has(item.id));
    // Only explain the connection when the headline doesn’t already make it.
    const known =
      entity ?? (watched(story.titleSlug) ? story.entities[0] : undefined);
    const reason =
      known && !story.headline.includes(known.name)
        ? `You ${entity ? "follow" : "watched"} ${known.name}`
        : "";
    candidates.push({
      id: story.id,
      score:
        weightScore[story.weight] +
        (entity || watched(story.titleSlug) ? 2 : 0) +
        affinity(story.titleSlug) -
        story.minutesAgo / 2000,
      subject: story.entities[0].id,
      large: story.weight === "major",
      node: <StoryCard story={story} reason={reason} linked ranked />,
    });
  }

  // Hand-written conversations only: generated series threads read as filler.
  // Followed conversations live in Following.
  const talk = socialConversations
    .filter(
      (item) =>
        !item.spoiler &&
        item.category !== "episode" &&
        !followedConversations.has(item.id),
    )
    .map((conversation) => {
      const follows = following.has(conversation.username);
      const seen = watched(conversation.titleSlug);
      return {
        conversation,
        seen,
        score:
          (follows ? 1.5 : 0) +
          (seen ? 2 : 0) +
          // Room for people and titles the member doesn't know yet.
          (!follows && !seen ? 2.5 : 0) +
          affinity(conversation.titleSlug) +
          buzz(conversation.replies) -
          conversation.minutesAgo / 2000,
      };
    })
    .sort((a, b) => b.score - a.score)
    // One per author, so the pool introduces more people.
    .filter(
      (item, index, all) =>
        all.findIndex(
          (other) => other.conversation.username === item.conversation.username,
        ) === index,
    )
    .slice(0, CONVERSATION_POOL);

  for (const { conversation, seen, score } of talk) {
    const title = findTitle(conversation.titleSlug);
    candidates.push({
      id: conversation.id,
      score,
      subject: conversation.titleSlug,
      member: conversation.username,
      talk: true,
      node: (
        <SocialPost
          action="started a conversation"
          conversation={conversation}
          title={title}
          excerpt={excerpts[conversation.id] ?? latestReply(conversation.id)}
          context={seen && title ? `You’ve watched ${title.name}` : undefined}
        />
      ),
    });
  }

  for (const thought of sampleThoughts) {
    candidates.push({
      id: thought.key,
      score:
        (following.has(thought.username) ? 2.5 : 0) +
        (watched(thought.subject) ? 2 : 0) +
        affinity(thought.subject) +
        // Stands in for the reply-count signal a conversation gets.
        2 -
        thought.minutesAgo / 2000,
      subject: thought.subject,
      member: thought.username,
      talk: true,
      node: <SampleThought thought={thought} />,
    });
  }

  const pick = findTitle("his-girl-friday");
  if (pick) {
    candidates.push({
      id: "feature-pick",
      open: true,
      score: 5,
      subject: "his-girl-friday",
      node: (
        <section className="grid grid-cols-[minmax(0,1fr)_150px] items-end gap-4 py-9 max-md:grid-cols-[minmax(0,1fr)_96px]">
          <div>
            <DisplayText as="h3" className="mb-3 text-[clamp(30px,4.4vw,46px)]">
              Fast talk, faster plot.
            </DisplayText>
            <p className="mb-3 max-w-[48ch] text-sm italic text-offscript-muted">
              His Girl Friday never stops to breathe. Start here if you think
              old films are slow.
            </p>
            <Link
              className="border-b border-offscript-muted text-sm no-underline"
              href={titleHref(pick)}
            >
              Open {pick.name}
            </Link>
          </div>
          <Link aria-label={`Open ${pick.name}`} href={titleHref(pick)}>
            <Artwork title={pick} variant="p" />
          </Link>
        </section>
      ),
    });
  }

  const strip = (id: string, score: number, label: string, slugs: string[]) => {
    const list = slugs.map(findTitle).filter((title) => title !== undefined);
    candidates.push({
      id,
      score,
      subject: id,
      open: true,
      node: (
        <section className="py-8">
          <h3 className="m-0 mb-3 text-[15px] font-semibold">{label}</h3>
          <div className="grid grid-cols-3 gap-3">
            {list.map((title) => (
              <Link
                className="block no-underline"
                href={titleHref(title)}
                key={title.name}
              >
                <Artwork title={title} variant="l" preferStill />
                <span className="meta mt-1.5 block">{title.name}</span>
              </Link>
            ))}
          </div>
        </section>
      ),
    });
  };
  strip("feature-overlooked", 3.5, "Overlooked, short and tense", [
    "d-o-a",
    "detour",
    "carnival-of-souls",
  ]);

  if (twin) {
    candidates.push({
      id: "feature-twin",
      open: true,
      score: 3.5,
      subject: "twin",
      node: (
        <section className="py-8">
          <p className="meta m-0 mb-2">Your taste twin</p>
          <div className="flex items-center gap-3">
            <Avatar hue={twin.person.hue} size="small" />
            <Link
              className="min-w-0 flex-1 no-underline"
              href={`/members/${twin.person.username}`}
            >
              <b className="block">{twin.person.name}</b>
              <span className="meta">
                You both watched {twin.shared.map((t) => t.name).join(", ")}
              </span>
            </Link>
            <FollowButton username={twin.person.username} />
          </div>
          <p className="m-0 mt-3 text-sm text-offscript-muted">
            Try:{" "}
            {twin.theirs.map((title, index) => (
              <span key={title.name}>
                {index > 0 && ", "}
                <Link className="text-offscript-text" href={titleHref(title)}>
                  {title.name}
                </Link>
              </span>
            ))}
          </p>
        </section>
      ),
    });
  }

  return compose(candidates).map((item, index, list) => (
    <div
      key={item.id}
      className={
        index && !item.open && !list[index - 1].open
          ? "border-t border-white/10"
          : ""
      }
    >
      {item.node}
    </div>
  ));
}
