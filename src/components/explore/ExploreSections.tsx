"use client";

import Link from "next/link";
import { useState } from "react";
import { findTitle, titleHref } from "@/components/feed/titles";
import { Artwork } from "@/components/media/Artwork";
import { underTheRadar } from "@/lib/data/discover";
import { getDiscoverySignal } from "@/lib/data/discovery-signals";
import { allConversations } from "@/lib/data/conversation-directory";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import type { SocialConversation } from "@/lib/types/social";
import { slugify } from "@/lib/utils/slug";

const open = allConversations.filter(
  (item) => !item.spoiler && findTitle(item.titleSlug),
);

/** The busiest conversation for each of the five busiest titles. */
export const talking = [...open]
  .sort((a, b) => b.replies - a.replies)
  .filter(
    (item, index, list) =>
      list.findIndex((other) => other.titleSlug === item.titleSlug) === index &&
      list.findIndex((other) => other.headline === item.headline) === index,
  )
  .slice(0, 5);

/** Newest short thoughts that are not already shown above. */
const sentences = [...open]
  .filter((item) => item.headline.length <= 70 && !talking.includes(item))
  .sort((a, b) => a.minutesAgo - b.minutesAgo)
  .filter(
    (item, index, list) =>
      list.findIndex((other) => other.headline === item.headline) === index,
  )
  .slice(0, 6);

function TitleRef({ item }: { item: SocialConversation }) {
  const title = findTitle(item.titleSlug);
  return title ? (
    <Link className="mono underline" href={titleHref(title)}>
      {title.name}
    </Link>
  ) : null;
}

export function TalkingAbout() {
  const [first, ...rest] = talking;
  if (!first) return null;
  const title = findTitle(first.titleSlug);
  return (
    <div className="grid gap-8 md:grid-cols-[5fr_7fr]">
      <article>
        {title && (
          <Link
            aria-label={title.name}
            className="block max-md:mx-auto max-md:max-w-[260px]"
            href={titleHref(title)}
          >
            <Artwork title={title} variant="p" />
          </Link>
        )}
        <Link
          className="mt-3 block font-display text-[clamp(30px,4vw,52px)] font-black uppercase leading-[.9] no-underline [font-stretch:62%] hover:text-offscript-lime"
          href={`/conversations/${first.id}`}
        >
          {first.headline}
        </Link>
        <p className="mono mt-2">
          <TitleRef item={first} /> · @{first.username} · {first.replies}{" "}
          replies
        </p>
      </article>
      <div>
        {rest.map((item) => (
          <article className="border-t border-[#333] py-5" key={item.id}>
            <Link
              className="block text-xl font-semibold leading-snug no-underline hover:text-offscript-lime"
              href={`/conversations/${item.id}`}
            >
              {item.headline}
            </Link>
            <p className="mono m-0 mt-2">
              <TitleRef item={item} /> · @{item.username} · {item.replies}{" "}
              replies
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function InASentence() {
  return (
    <div className="grid gap-x-8 md:grid-cols-2">
      {sentences.map((item) => (
        <article className="border-t border-[#333] py-5" key={item.id}>
          <Link
            className="block text-[clamp(20px,2.4vw,26px)] italic leading-snug no-underline hover:text-offscript-lime"
            href={`/conversations/${item.id}`}
          >
            “{item.headline}”
          </Link>
          <p className="mono m-0 mt-2">
            <Link href={`/members/${item.username}`}>@{item.username}</Link> on{" "}
            <TitleRef item={item} /> · {item.replies} replies
          </p>
        </article>
      ))}
    </div>
  );
}

// Everything with low visibility, minus what Discover's editors already picked.
const editorsPicks = new Set(underTheRadar.map((item) => item.slug));
const placeholders = new Set(
  series.filter((item) => item.placeholder).map((item) => item.slug),
);
const overlooked = titles.filter((title) => {
  const slug = slugify(title.name);
  return (
    !editorsPicks.has(slug) &&
    !placeholders.has(slug) &&
    getDiscoverySignal(slug).awareness <= 45
  );
});

export function Overlooked() {
  const [kind, setKind] = useState<"All" | "Film" | "Series">("All");
  const kinds = ["All", "Film", "Series"] as const;
  const list = overlooked.filter(
    (title) => kind === "All" || title.kind === kind,
  );
  return (
    <>
      <div
        className="mb-5 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Overlooked titles by type"
      >
        {kinds
          .filter(
            (item) =>
              item === "All" || overlooked.some((title) => title.kind === item),
          )
          .map((item) => (
            <button
              aria-pressed={kind === item}
              className={`mono min-h-10 border px-4 ${kind === item ? "border-offscript-lime text-offscript-lime" : "border-[#444]"}`}
              key={item}
              onClick={() => setKind(item)}
              type="button"
            >
              {item === "Film"
                ? "Films"
                : item === "Series"
                  ? "TV shows"
                  : "All"}
            </button>
          ))}
      </div>
      <div className="grid grid-cols-3 gap-x-4 gap-y-7 md:grid-cols-6">
        {list.slice(0, 12).map((title) => (
          <Link
            className="block no-underline hover:text-offscript-lime"
            href={titleHref(title)}
            key={title.name}
          >
            <Artwork title={title} variant="p" />
            <span className="mt-2 block text-sm font-semibold">
              {title.name}
            </span>
            <span className="mono">{title.year}</span>
          </Link>
        ))}
      </div>
      <p className="mt-6 flex gap-5">
        <Link className="mono underline" href="/explore/movies?radar=1">
          Browse all overlooked films
        </Link>
        {overlooked.some((title) => title.kind === "Series") && (
          <Link className="mono underline" href="/explore/shows?radar=1">
            Overlooked shows
          </Link>
        )}
      </p>
    </>
  );
}
