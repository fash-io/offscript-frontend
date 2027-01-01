"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { useTasteTwin } from "@/hooks/useTasteTwin";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { FollowButton } from "@/components/app/FollowButton";
import { SocialPost } from "@/components/app/SocialPost";
import { StoryCard } from "@/components/feed/StoryCard";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { YOUR_WATCHED_TITLES } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { excerpts, stories } from "@/lib/data/feed";
import { findTitle, titleHref } from "@/components/feed/titles";

// For You: each candidate gets a score, then the list is composed so neighbours differ.
type Candidate = {
  id: string;
  score: number;
  subject: string;
  member?: string;
  talk?: boolean;
  node: ReactNode;
};

const weightScore = { major: 5.5, standard: 2.5, minor: 1 };
// Popularity is logarithmic and capped below the relevance bonuses.
const buzz = (replyCount: number) => Math.min(2, Math.log10(replyCount + 1));

function compose(candidates: Candidate[]) {
  const pool = [...candidates];
  const result: Candidate[] = [];
  const members = new Map<string, number>();
  while (pool.length) {
    const recent = result.slice(-2);
    const inRun = recent.length === 2 && recent.every((item) => item.talk);
    const value = (item: Candidate) =>
      item.score -
      (recent.some((other) => other.subject === item.subject) ? 6 : 0) -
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

export function ForYouFeed() {
  const { followedEntities, following } = usePrototypeState();
  const twin = useTasteTwin(following);
  const watched = (slug?: string) =>
    Boolean(slug && YOUR_WATCHED_TITLES.includes(slug));
  const candidates: Candidate[] = [];

  for (const story of stories) {
    if (story.certainty === "Speculation" || story.certainty === "Rumour")
      continue;
    const entity = story.entities.find((item) => followedEntities.has(item.id));
    // Only explain the connection when the headline doesn’t already make it.
    const known = entity ?? (watched(story.titleSlug) ? story.entities[0] : undefined);
    const reason =
      known && !story.headline.includes(known.name)
        ? `You ${entity ? "follow" : "watched"} ${known.name}`
        : "";
    candidates.push({
      id: story.id,
      score:
        weightScore[story.weight] +
        (entity || watched(story.titleSlug) ? 3 : 0) -
        story.minutesAgo / 2000,
      subject: story.entities[0].id,
      node: <StoryCard story={story} reason={reason} />,
    });
  }

  for (const conversation of allConversations
    .filter((item) => !item.spoiler && item.category !== "episode")
    .slice(0, 7)) {
    const follows = following.has(conversation.username);
    const seen = watched(conversation.titleSlug);
    const title = findTitle(conversation.titleSlug);
    candidates.push({
      id: conversation.id,
      score:
        (follows ? 3 : 0) +
        (seen ? 2.5 : 0) +
        buzz(conversation.replies) -
        conversation.minutesAgo / 2000,
      subject: conversation.titleSlug,
      member: conversation.username,
      talk: true,
      node: (
        <div className="border-t border-[#333]">
          <SocialPost
            compact
            conversation={conversation}
            title={title}
            excerpt={excerpts[conversation.id]}
            context={seen && title ? `You’ve watched ${title.name}` : undefined}
          />
        </div>
      ),
    });
  }

  const pick = findTitle("his-girl-friday");
  if (pick) {
    candidates.push({
      id: "feature-pick",
      score: 5,
      subject: "his-girl-friday",
      node: (
        <section className="grid grid-cols-[minmax(0,1fr)_150px] items-end gap-4 border-t border-[#333] py-7 max-md:grid-cols-[minmax(0,1fr)_96px]">
          <div>
            <p className="meta m-0 mb-2">Worth discovering</p>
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
      node: (
        <section className="border-t border-[#333] py-5">
          <p className="meta m-0 mb-3">{label}</p>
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
  strip("feature-overlooked", 3.5, "Overlooked: short, tense, worth a night", [
    "d-o-a",
    "detour",
    "carnival-of-souls",
  ]);

  if (twin) {
    candidates.push({
      id: "feature-twin",
      score: 3.5,
      subject: "twin",
      node: (
        <section className="border-t border-[#333] py-5">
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

  return compose(candidates).map((item) => (
    <Fragment key={item.id}>{item.node}</Fragment>
  ));
}
