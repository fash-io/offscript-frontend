"use client";

import type { Title } from "@/lib/types/title";
import { Artwork } from "@/components/media/Artwork";
import Link from "next/link";
import { Avatar } from "@/components/shared/Avatar";
import { allCollections } from "@/lib/data/collections";
import { communityPeople } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { titleGenres } from "@/lib/data/genres";
import { industryPeople } from "@/lib/data/people";
import { slugify } from "@/lib/utils/slug";

type SearchOverlayProps = {
  titles: Title[];
  value: string;
  onValueChange: (value: string) => void;
  onClose: () => void;
  onSelect: (title: Title) => void;
  onFullSearch?: () => void;
};

export function SearchOverlay({ titles, value, onValueChange, onClose, onSelect, onFullSearch }: SearchOverlayProps) {
  const query = value.trim().toLowerCase();
  const filtered = titles
    .filter((title) => {
      const slug = slugify(title.name);
      return [
        title.name,
        title.kind,
        title.synopsis,
        title.director,
        title.country,
        title.language,
        ...(titleGenres[slug] ?? []),
        titleGenres[slug]?.join(" "),
      ].some((entry) => entry?.toLowerCase().includes(query));
    })
    .slice(0, 8);
  const matchingIndustry = query
    ? industryPeople
        .filter((person) =>
          [person.name, ...person.roles].some((entry) =>
            entry.toLowerCase().includes(query),
          ),
        )
        .slice(0, 3)
    : [];
  const matchingCommunity = query
    ? communityPeople
        .filter((person) =>
          [person.username, person.name, person.bio, ...person.genres].some(
            (entry) => entry.toLowerCase().includes(query),
          ),
        )
        .slice(0, 3)
    : [];
  const matchingConversations = query
    ? allConversations
        .filter((conversation) =>
          conversation.headline.toLowerCase().includes(query),
        )
        .slice(0, 3)
    : [];
  const matchingCollections = query
    ? allCollections
        .filter((collection) =>
          [collection.title, collection.description, collection.username]
        .filter((entry): entry is string => typeof entry === "string")
        .some((entry) => entry.toLowerCase().includes(query)),
        )
        .slice(0, 3)
    : [];
  const recentSearches = ["Nosferatu", "Silent horror"];
  const suggestions = ["Nosferatu", "Sherlock", "Thriller", "Buster Keaton", "Silent horror"];

  return (
    <div className="fixed inset-0 z-[80] overflow-auto bg-offscript-background px-[clamp(16px,5vw,72px)] pb-[60px] pt-[calc(24px+env(safe-area-inset-top,0px))]" role="dialog" aria-modal="true" aria-label="Search" onKeyDown={(event) => event.key === "Escape" && onClose()}>
      <div className="mb-8 flex items-center gap-4 border-b-2 border-offscript-lime">
        <input
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          className="min-w-0 flex-1 text-ellipsis border-0 bg-transparent font-display text-[clamp(32px,6vw,72px)] max-md:text-[28px] font-black uppercase leading-[1.2] text-offscript-text outline-none [font-stretch:62%]"
          placeholder="Search titles, people"
          onKeyDown={(event) => {
            if (event.key === "Enter") onFullSearch?.();
          }}
          autoFocus
        />
        <button className="mono min-h-11 shrink-0 px-1" type="button" onClick={onClose}>Close</button>
      </div>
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
        <div className="grid gap-8">
          {filtered.length > 0 && (
            <section>
              <p className="mono mb-3 text-offscript-lime">Titles</p>
              <div className="flex flex-wrap items-start gap-6">
                {filtered.map((title) => (
                  <button
                    className="w-24 flex-none text-left"
                    key={title.name}
                    onClick={() => onSelect(title)}
                    aria-label={`Open ${title.name}`}
                    type="button"
                  >
                    <Artwork title={title} />
                    <span className="mt-1.5 block font-mono text-[11px] text-offscript-muted">{title.name}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
          {(matchingIndustry.length > 0 || matchingCommunity.length > 0) && (
            <section>
              <p className="mono mb-3 text-offscript-lime">People</p>
              <div className="grid max-w-3xl gap-3">
                {matchingIndustry.map((person) => (
                  <Link
                    className="flex items-center gap-3 border-t border-[#333] pt-3 no-underline"
                    href={`/people/${slugify(person.name)}`}
                    key={person.name}
                    onClick={onClose}
                  >
                    <Avatar hue={(person.name.length * 37) % 360} size="small" />
                    <span>{person.name}<span className="mono block">{person.roles.join(" / ")}</span></span>
                  </Link>
                ))}
                {matchingCommunity.map((person) => (
                  <Link
                    className="flex items-center gap-3 border-t border-[#333] pt-3 no-underline"
                    href={`/members/${person.username}`}
                    key={person.username}
                    onClick={onClose}
                  >
                    <Avatar hue={person.hue} size="small" />
                    <span>@{person.username}<span className="mono block">{person.name}</span></span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {(matchingConversations.length > 0 || matchingCollections.length > 0) && (
            <section className="grid max-w-3xl gap-5">
              {matchingConversations.length > 0 && (
                <div>
                  <p className="mono mb-2 text-offscript-lime">Conversations</p>
                  {matchingConversations.map((conversation) => (
                    <Link
                      className="block border-t border-[#333] py-3 no-underline"
                      href={`/conversations/${conversation.id}`}
                      key={conversation.id}
                      onClick={onClose}
                    >
                      {conversation.headline}
                    </Link>
                  ))}
                </div>
              )}
              {matchingCollections.length > 0 && (
                <div>
                  <p className="mono mb-2 text-offscript-lime">Collections</p>
                  {matchingCollections.map((collection) => (
                    <Link
                      className="block border-t border-[#333] py-3 no-underline"
                      href={`/collections/${slugify(collection.title)}`}
                      key={collection.title}
                      onClick={onClose}
                    >
                      {collection.title}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
          {!filtered.length &&
            !matchingIndustry.length &&
            !matchingCommunity.length &&
            !matchingConversations.length &&
            !matchingCollections.length && (
              <p className="mono">Nothing matches that search. Try another title, genre or name.</p>
            )}
        </div>
      )}
      {onFullSearch && (
        <button
          className="mono mt-10 border-b-2 border-offscript-lime"
          type="button"
          onClick={onFullSearch}
        >
          Open full Search
        </button>
      )}
    </div>
  );
}
