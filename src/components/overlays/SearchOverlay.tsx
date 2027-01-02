"use client";

import type { ReactNode } from "react";
import type { Title } from "@/lib/types/title";
import { Artwork } from "@/components/media/Artwork";
import Link from "next/link";
import { Avatar } from "@/components/shared/Avatar";
import { search, titleOf, type Section } from "@/lib/search";
import { slugify } from "@/lib/utils/slug";

const LIMIT = 5;
const row =
  "flex min-h-12 items-center gap-3 border-t border-[#333] py-2 no-underline hover:text-offscript-lime";

type SearchOverlayProps = {
  value: string;
  onValueChange: (value: string) => void;
  onClose: () => void;
  onSelect: (title: Title) => void;
  onFullSearch?: (category?: Section) => void;
};

export function SearchOverlay({
  value,
  onValueChange,
  onClose,
  onSelect,
  onFullSearch,
}: SearchOverlayProps) {
  const query = value.trim().toLowerCase();
  const results = search(query);
  const recentSearches = ["Nosferatu", "Silent horror"];
  const suggestions = [
    "Nosferatu",
    "Sherlock",
    "Thriller",
    "Buster Keaton",
    "Silent horror",
  ];

  const posters = (items: Title[]) => (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {items.slice(0, LIMIT).map((title) => (
        <button
          className="w-[84px] flex-none self-start text-left"
          key={title.name}
          onClick={() => onSelect(title)}
          aria-label={`Open ${title.name}`}
          type="button"
        >
          <Artwork title={title} />
          <span className="meta mt-1 block">{title.name}</span>
        </button>
      ))}
    </div>
  );
  const person = (
    key: string,
    href: string,
    hue: number,
    name: string,
    detail: string,
  ) => (
    <Link className={row} href={href} key={key} onClick={onClose}>
      <Avatar hue={hue} size="small" className="!size-9" />
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        <span className="meta block truncate">{detail}</span>
      </span>
    </Link>
  );
  const sections: { name: Section; count: number; body: () => ReactNode }[] = [
    {
      name: "Movies",
      count: results.movies.length,
      body: () => posters(results.movies),
    },
    {
      name: "TV Shows",
      count: results.shows.length,
      body: () => posters(results.shows),
    },
    {
      name: "Members",
      count: results.members.length,
      body: () =>
        results.members
          .slice(0, LIMIT)
          .map((p) =>
            person(
              p.username,
              `/members/${p.username}`,
              p.hue,
              p.name,
              `@${p.username}`,
            ),
          ),
    },
    {
      name: "Industry People",
      count: results.industry.length,
      body: () =>
        results.industry
          .slice(0, LIMIT)
          .map((p) =>
            person(
              p.name,
              `/people/${slugify(p.name)}`,
              (p.name.length * 37) % 360,
              p.name,
              p.roles.join(" / "),
            ),
          ),
    },
    {
      name: "Conversations",
      count: results.conversations.length,
      body: () =>
        results.conversations.slice(0, LIMIT).map((conversation) => {
          const title = titleOf(conversation.titleSlug);
          return (
            <Link
              className={row}
              href={`/conversations/${conversation.id}`}
              key={conversation.id}
              onClick={onClose}
            >
              <span className="min-w-0">
                <span className="line-clamp-2 font-semibold leading-snug">
                  {conversation.spoiler
                    ? "Spoiler discussion"
                    : conversation.headline}
                </span>
                <span className="meta block">
                  {title && `On ${title.name} · `}
                  {conversation.spoiler &&
                    conversation.scope &&
                    `${conversation.scope} · `}
                  @{conversation.username}
                </span>
              </span>
            </Link>
          );
        }),
    },
    {
      name: "Collections",
      count: results.collections.length,
      body: () =>
        results.collections.slice(0, LIMIT).map((collection) => (
          <Link
            className={row}
            href={`/collections/${slugify(collection.title)}`}
            key={collection.title}
            onClick={onClose}
          >
            <span className="font-semibold">{collection.title}</span>
          </Link>
        )),
    },
  ];
  const matched = query ? sections.filter((section) => section.count > 0) : [];

  return (
    <div
      className="fixed inset-0 z-[80] flex h-dvh flex-col bg-offscript-background pt-[calc(16px+env(safe-area-inset-top,0px))]"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      onKeyDown={(event) => event.key === "Escape" && onClose()}
    >
      <div className="mx-[clamp(16px,5vw,72px)] md:mx-auto md:w-full max-w-3xl flex items-center gap-4 border-b-2 border-offscript-lime">
        <input
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          className="min-w-0 flex-1 text-ellipsis border-0 bg-transparent font-display text-[clamp(32px,5vw,56px)] max-md:text-[28px] font-black uppercase leading-[1.2] text-offscript-text focus-visible:!outline-none [font-stretch:62%]"
          placeholder="Search titles, people"
          onKeyDown={(event) => {
            if (event.key === "Enter") onFullSearch?.();
          }}
          autoFocus
        />
        <button
          className="mono min-h-11 shrink-0 px-1"
          type="button"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[clamp(16px,5vw,72px)] py-5"
        data-search-results
      >
        <div className="mx-auto max-w-3xl">
          {!query ? (
            <div className="grid gap-8">
              <section>
                <p className="mono mb-3 text-offscript-lime">Recent</p>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <button
                      className="mono border border-[#444] px-3 py-1.5"
                      key={term}
                      onClick={() => onValueChange(term)}
                      type="button"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <p className="mono mb-3 text-offscript-lime">Suggestions</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((term) => (
                    <button
                      className="mono border border-[#444] px-3 py-1.5"
                      key={term}
                      onClick={() => onValueChange(term)}
                      type="button"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="grid gap-7">
              {matched.map((section) => (
                <section
                  aria-label={section.name}
                  className="min-w-0"
                  key={section.name}
                >
                  <div className="mb-1 flex min-h-11 items-center justify-between gap-4">
                    <h2 className="m-0 text-[15px] font-semibold">
                      {section.name}
                    </h2>
                    {section.count > LIMIT && onFullSearch && (
                      <button
                        type="button"
                        aria-label={`View all ${section.name}`}
                        className="min-h-11 text-sm text-offscript-muted underline underline-offset-4 hover:text-offscript-lime"
                        onClick={() => onFullSearch(section.name)}
                      >
                        View all
                      </button>
                    )}
                  </div>
                  {section.body()}
                </section>
              ))}
              {!matched.length && (
                <p className="mono">
                  Nothing matches that search. Try another title, genre or name.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      {onFullSearch && (
        <div className="border-t border-[#333] px-[clamp(16px,5vw,72px)] pb-[env(safe-area-inset-bottom,0px)]">
          <button
            className="mono mx-auto block min-h-12 w-full max-w-3xl text-left underline"
            type="button"
            onClick={() => onFullSearch()}
          >
            Open full Search
          </button>
        </div>
      )}
    </div>
  );
}
