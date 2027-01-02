"use client";

import Link from "next/link";
import { useState } from "react";
import { ShareAbout, usePublishing } from "@/components/publish/Publishing";
import { MyPosts } from "@/components/publish/MyPosts";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import { ActionButton } from "@/components/shared/ActionButton";
import { EmptyState } from "@/components/app/EmptyState";
import { PageShell } from "@/components/app/PageShell";
import { SocialPost } from "@/components/app/SocialPost";
import { PreviewStateRegion } from "@/components/layout/PreviewStateBoundary";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { allConversations } from "@/lib/data/conversation-directory";
import { titles } from "@/lib/data/titles";
import { industryProfiles } from "@/lib/data/member-industry-profiles";
import { slugify } from "@/lib/utils/slug";

type IndustryPerson = {
  name: string;
  roles: string[];
  count: number;
  credits: string[];
  titleSlugs: string[];
};

export function IndustryProfile({ person }: { person: IndustryPerson }) {
  const [fullFilmography, setFullFilmography] = useState(false);
  const { following, toggleFollow, requireAuth } = usePrototypeState();
  const { open } = usePublishing();
  const slug = slugify(person.name);
  const profile = industryProfiles[slug];
  const knownForSlugs =
    profile?.knownFor.map((item) => item.slug) ?? person.titleSlugs.slice(0, 2);
  const knownFor = knownForSlugs
    .map((knownSlug) => {
      const title = titles.find(
        (candidate) => slugify(candidate.name) === knownSlug,
      );
      const reason = profile?.knownFor.find(
        (item) => item.slug === knownSlug,
      )?.reason;
      return title ? { title, reason } : null;
    })
    .filter(
      (
        item,
      ): item is {
        title: (typeof titles)[number];
        reason: string | undefined;
      } => Boolean(item),
    );
  const communityConversations = allConversations
    .filter(
      (conversation) =>
        conversation.category === "people" ||
        person.titleSlugs.includes(conversation.titleSlug),
    )
    .slice(0, 4);
  const followingPerson = following.has(person.name);

  const toggleFollowPerson = () => {
    toggleFollow(person.name);
  };

  const creditTitles = titles.filter((title) =>
    person.titleSlugs.includes(slugify(title.name)),
  );
  const visibleCredits = fullFilmography
    ? creditTitles
    : creditTitles.slice(0, 3);

  return (
    <PageShell className="block pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
      <section
        className="relative min-h-[clamp(520px,62vw,720px)] max-md:min-h-0"
        style={
          {
            "--h": (person.name.length * 37) % 360,
          } as React.CSSProperties
        }
      >
        <div
          className="absolute right-[2%] top-0 grid aspect-[3/4] w-[min(40%,400px)] place-items-start p-[18px] font-display text-[72px] font-black text-[#f4f0e8]/50 [font-stretch:62%] max-md:relative max-md:ml-auto max-md:mr-0 max-md:w-[70%] max-md:text-[96px]"
          style={{
            background: `linear-gradient(160deg, hsl(var(--h) 45% 38%), hsl(var(--h) 40% 12%))`,
          }}
        >
          {person.name[0]}
        </div>
        <DisplayText
          as="h1"
          className="absolute bottom-[clamp(120px,14vw,170px)] left-[-.02em] z-[2] max-w-[92%] text-[clamp(70px,15vw,230px)] max-md:relative max-md:bottom-auto max-md:left-0 max-md:-mt-[.35em] max-md:max-w-none max-md:text-[clamp(56px,18vw,120px)]"
        >
          {person.name}
        </DisplayText>
        <div className="absolute bottom-0 left-0 z-[3] grid max-w-[560px] gap-3 max-md:relative max-md:mt-3.5">
          <ShareAbout
            primary={`person:${slugify(person.name)}`}
            name={person.name}
          />
          <MyPosts about={`person:${slugify(person.name)}`} />
          <div className="flex flex-wrap gap-2">
            {person.roles.map((role) => (
              <span
                className="bg-offscript-lime px-2 py-1 font-mono text-[12px] font-semibold text-[#171717]"
                key={role}
              >
                {role}
              </span>
            ))}
          </div>
          <p className="m-0">
            {profile?.summary ??
              "Industry profile and selected catalogue credits from OFFSCRIPT."}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ActionButton
              active={followingPerson}
              aria-pressed={followingPerson}
              onClick={toggleFollowPerson}
            >
              {followingPerson ? "Following" : "Follow"}
            </ActionButton>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <DisplayText as="h2" className="mb-4 text-[clamp(40px,7vw,84px)]">
          Known for<span className="text-offscript-lime">.</span>
        </DisplayText>
        <div className="flex flex-wrap items-end gap-[clamp(16px,3vw,40px)]">
          {knownFor.map(({ title, reason }, index) => (
            <Link
              aria-label={`Open ${title.name}`}
              className="block max-w-[200px] no-underline"
              href={
                title.kind === "Series"
                  ? `/series/${slugify(title.name)}`
                  : `/film/${slugify(title.name)}`
              }
              key={title.name}
            >
              <span
                className="block w-full"
                style={{ width: index === 0 ? 200 : 130 }}
              >
                <Artwork title={title} variant={title.shape} />
              </span>
              <p
                className="mt-2 why text-wrap"
                style={{ width: index === 0 ? 200 : 130 }}
              >
                {reason ?? "A selected title from this profile."}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <DisplayText as="h2" className="mb-2 text-[clamp(34px,5vw,60px)]">
          Filmography
        </DisplayText>
        {visibleCredits.length ? (
          visibleCredits.map((title) => (
            <div
              className="grid grid-cols-[50px_45px_minmax(0,1fr)_auto] items-start gap-[14px] border-t border-[#333] py-4"
              key={title.name}
            >
              <span className="font-display text-[28px] text-offscript-muted [font-stretch:62%]">
                {title.year}
              </span>
              <Artwork title={title} />
              <div>
                <b className="block">{title.name}</b>
                <span className="mono block">
                  {title.kind} · Selected credit
                </span>
              </div>
              <Link
                className="rounded-[3px] border border-offscript-text px-4 py-2 text-[13px] no-underline"
                href={
                  title.kind === "Series"
                    ? `/series/${slugify(title.name)}`
                    : `/film/${slugify(title.name)}`
                }
              >
                View
              </Link>
            </div>
          ))
        ) : (
          <EmptyState eyebrow="Filmography" title="No selected credits.">
            Credits are not available for this profile yet.
          </EmptyState>
        )}
        {creditTitles.length > 3 && (
          <button
            className="mt-3.5 border-b border-offscript-muted pb-0.5 text-sm text-offscript-muted"
            type="button"
            onClick={() => setFullFilmography((value) => !value)}
          >
            {fullFilmography ? "Show fewer credits" : "Show full filmography"}
          </button>
        )}
      </section>

      <section className="mt-14">
        <DisplayText as="h2" className="mb-3 text-[clamp(34px,5vw,60px)]">
          Frequent collaborators
        </DisplayText>
        <p className="mb-4 max-w-[60ch] font-sans text-sm italic text-offscript-muted">
          Built from shared production credits. Shown here as a design sample;
          real relationships will be precomputed from stored credits.
        </p>
        {(
          profile?.collaborators ?? [
            {
              name: "Shared production",
              relationship: "Catalogue relationship",
              sampleCount: 1,
            },
          ]
        ).map((collaborator) => (
          <div
            className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-6 border-t border-[#333] px-0 py-5"
            key={collaborator.name}
          >
            <div>
              <b className="block font-display text-[clamp(30px,5vw,60px)] leading-[.9] [font-stretch:62%]">
                {collaborator.name}
              </b>
              <span className="mono block">{collaborator.relationship}</span>
            </div>
            <span className="border border-dashed border-offscript-muted px-2 py-0.5 font-mono text-[11px] text-offscript-muted">
              Sample: {collaborator.sampleCount} shared{" "}
              {collaborator.sampleCount === 1 ? "production" : "productions"}
            </span>
          </div>
        ))}
      </section>

      <section className="mx-auto mt-14 max-w-[720px]">
        <DisplayText as="h2" className="mb-2 text-[clamp(34px,5vw,60px)]">
          What the community says
        </DisplayText>
        <PreviewStateRegion
          region="industry"
          emptyActions={
            <button
              className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm"
              type="button"
              onClick={() =>
                requireAuth("share on Offscript", () =>
                  open({ primary: `person:${slugify(person.name)}` }),
                )
              }
            >
              Share a thought
            </button>
          }
        >
          {communityConversations.length ? (
            communityConversations.map((conversation) => (
              <SocialPost
                compact
                conversation={conversation}
                title={titles.find(
                  (title) => slugify(title.name) === conversation.titleSlug,
                )}
                key={conversation.id}
              />
            ))
          ) : (
            <EmptyState
              eyebrow="Community"
              title="No thoughts on this person yet."
              actions={
                <button
                  className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm"
                  type="button"
                  onClick={() =>
                    requireAuth("share on Offscript", () =>
                      open({ primary: `person:${slugify(person.name)}` }),
                    )
                  }
                >
                  Share a thought
                </button>
              }
            >
              Be the first to share a thought about their work.
            </EmptyState>
          )}
        </PreviewStateRegion>
      </section>
    </PageShell>
  );
}
