"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { FollowButton } from "@/components/app/FollowButton";
import { SocialPost } from "@/components/app/SocialPost";
import { StoryCard } from "@/components/feed/StoryCard";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { communityPeople, YOUR_WATCHED_TITLES } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { stories, type Story } from "@/lib/data/feed";
import { findTitle, titleHref } from "@/components/feed/titles";

// For You: weight first, then relevance to follows, then recency.
const weightScore = { major: 2, standard: 1, minor: 0 };

export function ForYouFeed() {
  const { followedEntities } = usePrototypeState();
  const isFollowed = (story: Story) => story.entities.some((entity) => followedEntities.has(entity.id));
  const picked = stories
    .filter((story) => story.certainty !== "Speculation")
    .sort((a, b) => weightScore[b.weight] - weightScore[a.weight] || Number(isFollowed(b)) - Number(isFollowed(a)) || a.minutesAgo - b.minutesAgo)
    .slice(0, 4);
  const reason = (story: Story) => {
    const entity = story.entities.find((item) => followedEntities.has(item.id));
    return entity ? `Because you follow ${entity.name}` : "Getting attention";
  };

  const posts = allConversations.slice(0, 6);
  const twin = communityPeople.find((person) => person.username === "yinka.reels") ?? communityPeople[0];
  const shared = twin.watched.filter((slug) => YOUR_WATCHED_TITLES.includes(slug)).map(findTitle).filter((t) => t !== undefined);
  const theirs = twin.recommends.filter((slug) => !YOUR_WATCHED_TITLES.includes(slug)).slice(0, 3).map(findTitle).filter((t) => t !== undefined);
  const pick = findTitle("his-girl-friday");
  const overlooked = findTitle("d-o-a");

  const post = (index: number) => {
    const conversation = posts[index];
    return conversation ? (
      <div className="border-t border-[#333]">
        <SocialPost conversation={conversation} title={findTitle(conversation.titleSlug)} />
      </div>
    ) : null;
  };

  const feature = (label: string, headline: string, text: string, title: ReturnType<typeof findTitle>) =>
    title ? (
      <section className="grid grid-cols-[minmax(0,1fr)_150px] items-end gap-4 border-t border-[#333] py-7 max-md:grid-cols-[minmax(0,1fr)_96px]">
        <div>
          <p className="mono mb-2 text-offscript-lime">{label}</p>
          <DisplayText as="h3" className="mb-3 text-[clamp(30px,4.4vw,46px)]">{headline}</DisplayText>
          <p className="mb-3 max-w-[48ch] text-sm italic text-offscript-muted">{text}</p>
          <Link className="border-b border-offscript-muted text-sm no-underline" href={titleHref(title)}>Open {title.name}</Link>
        </div>
        <Link aria-label={`Open ${title.name}`} href={titleHref(title)}>
          <Artwork title={title} variant="p" />
        </Link>
      </section>
    ) : null;

  const story = (index: number) => (picked[index] ? <StoryCard story={picked[index]} reason={reason(picked[index])} /> : null);

  const feed: ReactNode[] = [
    post(0),
    story(0),
    post(1),
    feature("Worth discovering", "Fast talk, faster plot.", "His Girl Friday never stops to breathe. Start here if you think old films are slow.", pick),
    post(2),
    story(1),
    post(3),
    <section key="twin" className="border-t border-[#333] py-7">
      <p className="mono mb-2 text-offscript-lime">Your taste twin</p>
      <div className="flex items-center gap-3">
        <Avatar hue={twin.hue} size="small" />
        <Link className="min-w-0 flex-1 no-underline" href={`/members/${twin.username}`}>
          <b className="block text-xl">{twin.name}</b>
          <span className="mono">@{twin.username}</span>
        </Link>
        <FollowButton username={twin.username} />
      </div>
      <p className="my-3 max-w-[56ch] text-sm italic text-offscript-muted">
        You both watched {shared.map((t) => t.name).join(" and ")}. Here is what they love that you have not seen.
      </p>
      <div className="flex gap-3">
        {theirs.map((title) => (
          <Link className="block w-[92px] no-underline" href={titleHref(title)} key={title.name}>
            <Artwork title={title} variant="p" />
            <span className="mono mt-1.5 block">{title.name}</span>
          </Link>
        ))}
      </div>
    </section>,
    story(2),
    post(4),
    feature("Overlooked", "One day to solve his own murder.", "D.O.A. opens with a man reporting his own poisoning, and never slows down.", overlooked),
    story(3),
    post(5),
  ];

  return (
    <>
      {feed.map((item, index) => <Fragment key={index}>{item}</Fragment>)}
      <p className="mono border-t border-[#333] py-6">You’re all caught up.</p>
    </>
  );
}
