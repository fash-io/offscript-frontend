"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { StoryCard } from "@/components/feed/StoryCard";
import { findTitle, titleHref } from "@/components/feed/titles";
import { PicksSection } from "@/components/home/sections/PicksSection";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import { useCanvasMotion } from "@/hooks/useCanvasMotion";
import { allCollections } from "@/lib/data/collections";
import { allConversations } from "@/lib/data/conversation-directory";
import {
  discoverOrder,
  newsIds,
  personSpotlight,
  pick,
  underTheRadar,
  type DiscoverSectionId,
} from "@/lib/data/discover";
import { stories } from "@/lib/data/feed";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

const shell = "mx-auto max-w-[980px] px-page-gutter pt-20 max-md:pt-14";

function Heading({ children, note }: { children: ReactNode; note: string }) {
  return (
    <header className="mb-6">
      <DisplayText as="h2" className="text-[clamp(40px,6vw,72px)]">
        {children}
      </DisplayText>
      <p className="m-0 mt-2 text-sm text-offscript-muted">{note}</p>
    </header>
  );
}

/** A debate that belongs beside a title or pick. Renders nothing if there is none. */
function Debate({ id, slug }: { id?: string; slug?: string }) {
  const conversation = allConversations.find(
    (item) => !item.spoiler && (id ? item.id === id : item.titleSlug === slug),
  );
  if (!conversation) return null;
  return (
    <Link
      className="mt-3 block border-l-2 border-offscript-lime pl-3 text-sm no-underline hover:text-offscript-lime"
      href={`/conversations/${conversation.id}`}
    >
      “{conversation.headline}”
      <span className="mono mt-1 block">
        {conversation.replies} replies · join in
      </span>
    </Link>
  );
}

function TitleLink({
  title,
  shape,
  className = "",
}: {
  title: Title;
  shape: "p" | "l";
  className?: string;
}) {
  return (
    <Link
      aria-label={`${title.name}, ${title.kind}`}
      className={`block ${className}`}
      href={titleHref(title)}
    >
      <Artwork title={title} variant={shape} preferStill={shape === "l"} />
    </Link>
  );
}

// Momentum from conversations in the last week. Titles picked elsewhere on the page are left out.
function trending() {
  const picked = new Set([
    ...[pick.lead, ...pick.supporting].map((index) =>
      slugify(titles[index].name),
    ),
    ...underTheRadar.map((item) => item.slug),
    ...series.filter((item) => item.placeholder).map((item) => item.slug),
  ]);
  const totals = new Map<string, { replies: number; threads: number }>();
  for (const conversation of allConversations) {
    if (
      conversation.minutesAgo > 7 * 1440 ||
      picked.has(conversation.titleSlug)
    )
      continue;
    const total = totals.get(conversation.titleSlug) ?? {
      replies: 0,
      threads: 0,
    };
    totals.set(conversation.titleSlug, {
      replies: total.replies + conversation.replies,
      threads: total.threads + 1,
    });
  }
  return [...totals]
    .sort((a, b) => b[1].replies - a[1].replies)
    .flatMap(([slug, total]) => {
      const title = findTitle(slug);
      return title ? [{ slug, title, ...total }] : [];
    })
    .slice(0, 4);
}

// Sample thread counts are generated, so the reason stays qualitative.
const reason = ({ threads }: { threads: number }) =>
  threads > 1 ? "Several conversations this week" : "In conversation this week";

function Trending() {
  const [first, ...rest] = trending();
  if (!first) return null;
  return (
    <section className={shell} id="discover-trending">
      <Heading note="Gaining attention in OFFSCRIPT conversations right now.">
        Picking up.
      </Heading>
      <TitleLink
        className="aspect-[16/8] overflow-hidden [&>*]:h-full"
        shape="l"
        title={first.title}
      />
      <p className="mono mt-3 text-offscript-lime">{reason(first)}</p>
      <Link
        className="font-display text-[clamp(28px,4vw,44px)] font-black uppercase no-underline [font-stretch:62%]"
        href={titleHref(first.title)}
      >
        {first.title.name}
      </Link>
      <div className="mt-4 grid gap-x-6 md:grid-cols-3">
        {rest.map((item) => (
          <Link
            className="flex items-center gap-3 border-t border-[#333] py-4 no-underline hover:text-offscript-lime"
            href={titleHref(item.title)}
            key={item.slug}
          >
            <span className="w-[56px] shrink-0">
              <Artwork title={item.title} variant="p" />
            </span>
            <span>
              <b className="block">{item.title.name}</b>
              <span className="mono">{reason(item)}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Radar() {
  const list = underTheRadar.flatMap((item) => {
    const title = findTitle(item.slug);
    return title ? [{ ...item, title }] : [];
  });
  if (!list.length) return null;
  return (
    <section className={shell} id="discover-radar">
      <Heading note="Not obscure for its own sake. Just owed more attention.">
        Under the radar.
      </Heading>
      <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
        {list.map(({ slug, why, title }, index) => (
          <article
            className={`grid grid-cols-[110px_minmax(0,1fr)] items-start gap-4 max-md:grid-cols-[88px_minmax(0,1fr)] ${index % 2 ? "md:mt-14" : ""}`}
            key={slug}
          >
            <TitleLink shape="p" title={title} />
            <div>
              <Link
                className="font-display text-[30px] font-black uppercase leading-[.9] no-underline [font-stretch:62%] hover:text-offscript-lime"
                href={titleHref(title)}
              >
                {title.name}
              </Link>
              <p className="m-0 mt-2 text-sm leading-relaxed text-offscript-muted">
                {why}
              </p>
              <Debate slug={slug} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function News() {
  const list = newsIds.flatMap((id) =>
    stories.filter((story) => story.id === id),
  );
  if (!list.length) return null;
  return (
    <section className={shell} id="discover-news">
      <Heading note="Releases, trailers, casting and festivals.">
        New &amp; noteworthy.
      </Heading>
      <p className="mono mb-2">
        Prototype: stories about films and people outside the classic catalogue
        are invented samples.
      </p>
      <div className="grid items-start gap-x-10 md:grid-cols-2">
        {list.map((story) => (
          <StoryCard
            key={story.id}
            reason=""
            story={{
              ...story,
              weight: story.weight === "major" ? "standard" : story.weight,
            }}
          />
        ))}
      </div>
    </section>
  );
}

function Person() {
  const works = personSpotlight.titleSlugs.flatMap(
    (slug) => findTitle(slug) ?? [],
  );
  return (
    <section className={shell} id="discover-person">
      <div className="grid items-center gap-6 bg-offscript-surface p-6 md:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <p className="mono mb-2 text-offscript-lime">A person worth a look</p>
          <DisplayText as="h2" className="text-[clamp(36px,5vw,56px)]">
            {personSpotlight.name}
          </DisplayText>
          <p className="max-w-[48ch] text-sm leading-relaxed">
            {personSpotlight.why}
          </p>
          <Link
            className="border-b-2 border-offscript-lime text-sm font-semibold no-underline"
            href={`/people/${slugify(personSpotlight.name)}`}
          >
            See their work
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {works.map((title) => (
            <TitleLink key={title.name} shape="p" title={title} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Collections() {
  const list = [
    ...allCollections.filter((item) => item.editorial).slice(0, 2),
    ...allCollections.filter((item) => !item.editorial).slice(0, 2),
  ];
  if (!list.length) return null;
  return (
    <section className={shell} id="discover-collections">
      <Heading note="Shelves from the OFFSCRIPT desk and from members.">
        Collections.
      </Heading>
      {list.map((collection) => {
        const items = collection.titleSlugs.flatMap(
          (slug) => findTitle(slug) ?? [],
        );
        const href = `/collections/${slugify(collection.title)}`;
        return (
          <article
            className="border-t border-[#333] py-6"
            key={collection.title}
          >
            <p
              className={`mono mb-1 ${collection.editorial ? "text-offscript-lime" : ""}`}
            >
              {collection.editorial ? (
                "OFFSCRIPT Editorial"
              ) : (
                <>
                  Member collection ·{" "}
                  <Link href={`/members/${collection.username}`}>
                    @{collection.username}
                  </Link>
                </>
              )}
            </p>
            <Link
              className="text-xl font-semibold no-underline hover:text-offscript-lime"
              href={href}
            >
              {collection.title}
            </Link>
            <div className="mt-3 flex gap-3">
              {items.slice(0, 4).map((title) => (
                <TitleLink
                  className="w-[84px] max-md:w-0 max-md:flex-1"
                  key={title.name}
                  shape="p"
                  title={title}
                />
              ))}
            </div>
            <Link className="mono mt-3 inline-block underline" href={href}>
              See all {items.length} titles
            </Link>
          </article>
        );
      })}
    </section>
  );
}

const pickFooter = (
  <div className="mx-auto max-w-[980px] px-page-gutter">
    <p className="m-0 max-w-[60ch] leading-relaxed">{pick.note}</p>
    <Debate id={pick.conversationId} />
    <Link
      className="mt-4 inline-block border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold no-underline"
      href={`/features/${pick.feature.slug}`}
    >
      {pick.feature.label}
    </Link>
  </div>
);

export function DiscoverFeed() {
  useCanvasMotion();
  const sections: Record<DiscoverSectionId, ReactNode> = {
    pick: (
      <div id="discover-pick">
        <PicksSection
          footer={pickFooter}
          lead={pick.lead}
          note="Chosen by the desk. Not ranked."
          supporting={pick.supporting}
        />
      </div>
    ),
    trending: <Trending />,
    radar: <Radar />,
    news: <News />,
    person: <Person />,
    collections: <Collections />,
  };

  return discoverOrder.map((id) => (
    <Fragment key={id}>{sections[id]}</Fragment>
  ));
}
