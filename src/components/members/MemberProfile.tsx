"use client";

import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { EmptyState } from "@/components/app/EmptyState";
import { FollowButton } from "@/components/app/FollowButton";
import { PageShell } from "@/components/app/PageShell";
import { SocialPost } from "@/components/app/SocialPost";
import { PreviewStateRegion } from "@/components/layout/PreviewStateBoundary";
import { TabList } from "@/components/shared/TabList";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { allConversations } from "@/lib/data/conversation-directory";
import { CollectionStack } from "@/components/collections/CollectionStack";
import { allCollections } from "@/lib/data/collections";
import { filmCollections } from "@/lib/data/community";
import type { CommunityPerson } from "@/lib/types/social";
import { titles } from "@/lib/data/titles";
import { memberProfiles } from "@/lib/data/member-industry-profiles";
import { slugify } from "@/lib/utils/slug";

export function MemberProfile({ person }: { person: CommunityPerson }) {
  const [activity, setActivity] = useState<"Thoughts" | "Conversations">(
    "Thoughts",
  );
  const { loggedIn, myBest } = usePrototypeState();
  const profile = memberProfiles[person.username];
  const bestSlugs =
    loggedIn && person.username === "tola_3am" && myBest.length
      ? myBest
      : (profile?.bestSlugs ?? person.watched.slice(0, 5));
  const worth =
    profile?.worthSlugs ??
    person.recommends.slice(0, 3).map((slug) => ({
      slug,
      reason: "A title they would tell a friend to make time for.",
    }));
  const publicCollections =
    profile?.collections ??
    filmCollections
      .filter((collection) => collection.username === person.username)
      .map((collection) => ({
        title: collection.title,
        slugs: collection.titleSlugs,
      }));
  const personConversations = allConversations.filter(
    (conversation) => conversation.username === person.username,
  );
  const activityPosts =
    activity === "Thoughts"
      ? allConversations.slice(0, 2)
      : personConversations;
  const ownProfile = loggedIn && person.username === "tola_3am";

  const titleForSlug = (slug: string) =>
    titles.find((title) => slugify(title.name) === slug);
  const bestPosters = bestSlugs
    .map(titleForSlug)
    .filter((title): title is NonNullable<typeof title> => Boolean(title))
    .slice(0, 5);
  const worthTitles = worth
    .map((item) => ({ ...item, title: titleForSlug(item.slug) }))
    .filter(
      (
        item,
      ): item is typeof item & {
        title: NonNullable<typeof item.title>;
      } => Boolean(item.title),
    );

  const bannerPositions = [
    { desktop: ["47%", "8%", "160px", "-3deg"], mobile: ["8%", "4%", "42%"] },
    { desktop: ["62%", "46%", "128px", "2deg"], mobile: ["52%", "12%", "32%"] },
    { desktop: ["70%", "5%", "180px", "1deg"], mobile: ["30%", "26%", "38%"] },
    {
      desktop: ["85%", "30%", "112px", "-2deg"],
      mobile: ["72%", "22%", "24%"],
    },
    { desktop: ["50%", "60%", "104px", "3deg"], mobile: ["4%", "24%", "26%"] },
  ];

  return (
    <PageShell className="block !mx-auto !min-w-full !px-0">
      <section
        className="w-full"
        style={
          {
            "--h": person.hue,
            background: `linear-gradient(180deg, transparent 0, hsl(var(--h) 45% 30% / .14) 38%, transparent 92%)`,
          } as React.CSSProperties
        }
      >
        <div className="relative md:px-page-gutter max-w-content mx-auto min-h-[clamp(470px,54vw,640px)] overflow-hidden max-md:mx-0 max-md:min-h-[620px]">
          {bestPosters.map((title, index) => (
            <Link
              aria-label={`Open ${title.name}`}
              className="absolute left-[var(--desktop-left)] top-[var(--desktop-top)] w-[var(--poster-width)] rotate-[var(--poster-rotation)] shadow-[0_18px_40px_rgba(0,0,0,.35)] max-md:left-[var(--mobile-left)] max-md:top-[var(--mobile-top)] max-md:w-[var(--mobile-poster-width)]"
              href={
                title.kind === "Series"
                  ? `/series/${slugify(title.name)}`
                  : `/film/${slugify(title.name)}`
              }
              key={title.name}
              style={
                {
                  "--desktop-left": bannerPositions[index]?.desktop[0],
                  "--desktop-top": bannerPositions[index]?.desktop[1],
                  "--mobile-left": bannerPositions[index]?.mobile[0],
                  "--mobile-top": bannerPositions[index]?.mobile[1],
                  "--poster-width": bannerPositions[index]?.desktop[2],
                  "--poster-rotation": bannerPositions[index]?.desktop[3],
                  "--mobile-poster-width": bannerPositions[index]?.mobile[2],
                } as React.CSSProperties
              }
            >
              <Artwork title={title} variant={title.shape} />
            </Link>
          ))}
          <div className="absolute max-md:bg-gradient-to-t from-offscript-background bottom-[clamp(20px,3vw,40px)] md:left-[clamp(16px,4vw,48px)] md:right-[clamp(16px,4vw,48px)] z-[3] max-w-[560px] max-md:px-page-gutter">
            <p className="mono mb-2">
              Signature banner · {bestPosters.length} of 5 titles
            </p>
            <DisplayText
              as="h1"
              className="mb-3 text-[clamp(64px,8.5vw,128px)] [text-shadow:0_4px_40px_rgba(10,10,10,.65)]"
            >
              My best<span className="text-offscript-lime">.</span>
            </DisplayText>
            <div className="flex flex-wrap items-center gap-3.5">
              <Avatar hue={person.hue} size="large" className="size-16" />
              <div>
                <b className="block text-xl">{person.name}</b>
                <span className="mono">@{person.username}</span>
              </div>
              {ownProfile ? (
                <span className="flex flex-wrap gap-3">
                  <Link
                    className="rounded-[3px] border border-[#f4f0e8] px-4 py-[7px] text-[13px] no-underline"
                    href="/profile/edit"
                  >
                    EDIT PROFILE
                  </Link>
                  <Link
                    className="rounded-[3px] border border-offscript-lime px-4 py-[7px] text-[13px] no-underline"
                    href="/profile/edit-mybest"
                  >
                    EDIT MY BEST
                  </Link>
                </span>
              ) : (
                <FollowButton username={person.username} />
              )}
            </div>
            <p className="mt-3 mb-3">{person.bio}</p>
            <div className="flex gap-[18px]">
              <span>
                <b className="font-display text-[22px] [font-stretch:62%]">
                  {profile?.followers ?? 128}
                </b>{" "}
                <span className="mono">Followers</span>
              </span>
              <span>
                <b className="font-display text-[22px] [font-stretch:62%]">
                  {profile?.following ?? 64}
                </b>{" "}
                <span className="mono">Following</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="px-page-gutter max-w-content mx-auto max-md:px-4">
        <section className="mt-14">
          <p className="mono mb-1 text-offscript-lime">
            What they&apos;d tell a friend
          </p>
          <DisplayText as="h2" className="mb-4 text-[clamp(40px,7vw,84px)]">
            Worth your time<span className="text-offscript-lime">.</span>
          </DisplayText>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-[22px]">
            {worthTitles.map(({ title, reason }) => (
              <Link
                className="grid grid-cols-[84px_minmax(0,1fr)] gap-[14px] no-underline"
                href={`/film/${slugify(title.name)}`}
                key={title.name}
              >
                <span className="w-[84px]">
                  <Artwork title={title} variant={title.shape} />
                </span>
                <span>
                  <b className="block">{title.name}</b>
                  <span className="mt-1 block font-sans text-sm italic text-offscript-muted">
                    {reason}
                  </span>
                </span>
              </Link>
            ))}
          </div>
          <p className="mono mt-4">
            Separate from MY BEST. A title can be in both, one or neither.
          </p>
        </section>

        <section className="mt-14">
          <DisplayText as="h2" className="mb-4 text-[36px]">
            Public collections
          </DisplayText>
          {publicCollections.length ? (
            <ul className="m-0 grid list-none gap-x-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {publicCollections.map((collection) => {
                // Only collections with a page of their own are links.
                const linked = allCollections.some(
                  (item) => item.title === collection.title,
                );
                const Card = linked ? Link : "div";
                return (
                  <li className="border-t border-[#333]" key={collection.title}>
                    <Card
                      className="flex items-center gap-3 py-2.5 no-underline"
                      href={`/collections/${slugify(collection.title)}`}
                    >
                      <span className="flex-none">
                        <CollectionStack slugs={collection.slugs} />
                      </span>
                      <span className="min-w-0">
                        <b className="block text-[15px] leading-snug">
                          {collection.title}
                        </b>
                        <span className="mono">
                          {collection.slugs.length} titles
                        </span>
                      </span>
                    </Card>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mono">No public collections yet.</p>
          )}
        </section>

        <section className="mt-14 max-w-[720px]">
          <DisplayText as="h2" className="mb-2 text-[36px]">
            Activity
          </DisplayText>
          <TabList
            className="mb-3 gap-8 border-b border-[#333]"
            items={["Thoughts", "Conversations"] as const}
            label="Profile activity"
            value={activity}
            variant="compact"
            onChange={setActivity}
          />
          <PreviewStateRegion region="profile">
            {activityPosts.length ? (
              activityPosts.map((conversation) => (
                <SocialPost
                  compact
                  conversation={conversation}
                  title={titleForSlug(conversation.titleSlug)}
                  key={conversation.id}
                />
              ))
            ) : (
              <EmptyState eyebrow="This section" title="Nothing here yet.">
                Members choose what to show. This section is still empty.
              </EmptyState>
            )}
          </PreviewStateRegion>
        </section>
      </div>
    </PageShell>
  );
}
