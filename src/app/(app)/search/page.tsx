"use client";

import { Suspense, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { communityPeople } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { allCollections } from "@/lib/data/collections";
import { titleGenres } from "@/lib/data/genres";
import { industryPeople } from "@/lib/data/people";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { PageShell } from "@/components/app/PageShell";

type Section =
  | "Movies"
  | "TV Shows"
  | "Members"
  | "Industry People"
  | "Conversations"
  | "Collections";
type SearchCategory = "All" | Section;

// How many results each section shows on All.
const previewSize: Record<Section, number> = {
  Movies: 6,
  "TV Shows": 6,
  Members: 4,
  "Industry People": 4,
  Conversations: 3,
  Collections: 3,
};

/**
 * Matches for the query, most relevant first: the whole name, then the start of
 * the name or of a word in it, then anywhere in it, then the other details.
 * `weight` settles ties.
 */
function rank<T>(
  items: readonly T[],
  query: string,
  names: (item: T) => (string | undefined)[],
  details: (item: T) => (string | undefined)[],
  weight: (item: T) => number = () => 0,
) {
  const score = (item: T) => {
    const values = names(item).map((value) => value?.toLowerCase() ?? "");
    if (values.some((value) => value === query)) return 5;
    if (values.some((value) => value.startsWith(query))) return 4;
    if (values.some((value) => value.split(/\W+/).some((word) => word.startsWith(query)))) return 3;
    if (values.some((value) => value.includes(query))) return 2;
    return details(item).some((value) => value?.toLowerCase().includes(query)) ? 1 : 0;
  };
  return items
    .map((item) => ({ item, score: score(item), weight: weight(item) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.weight - a.weight)
    .map((entry) => entry.item);
}

const titleOf = (slug: string) =>
  titles.find((item) => slugify(item.name) === slug);

function search(query: string) {
  const genresOf = (name: string) => {
    const slug = slugify(name);
    return series.find((item) => item.slug === slug)?.genres ?? titleGenres[slug] ?? [];
  };
  const matchingTitles = rank(
    titles,
    query,
    (title) => [title.name],
    (title) => [title.kind, title.synopsis, title.director, title.country, title.language, genresOf(title.name).join(" ")],
  );
  return {
    movies: matchingTitles.filter((title) => title.kind === "Film"),
    shows: matchingTitles.filter((title) => title.kind === "Series"),
    members: rank(communityPeople, query, (p) => [p.name, p.username], (p) => [p.bio, ...p.genres]),
    industry: rank(industryPeople, query, (p) => [p.name], (p) => [...p.roles]),
    conversations: rank(
      allConversations,
      query,
      (c) => [c.headline],
      (c) => [c.username, titleOf(c.titleSlug)?.name],
      // Spoiler threads follow readable ones, since their headlines are hidden.
      (c) => (c.spoiler ? 0 : 1_000_000) + c.replies,
    ),
    collections: rank(allCollections, query, (c) => [c.title], (c) => [c.description, c.username]),
  };
}

const rowClass =
  "flex min-h-14 items-center gap-3 border-t border-[#333] py-2.5 no-underline hover:text-offscript-lime";
const pairClass = "grid grid-cols-2 gap-x-8 max-md:grid-cols-1";

export default function SearchPage() {
  return (
    <Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
      <SearchExperienceFromUrl />
    </Suspense>
  );
}

function SearchExperienceFromUrl() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  return <SearchExperience key={initialQuery} initialQuery={initialQuery} />;
}

function SearchExperience({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<SearchCategory>("All");
  const normalized = query.trim().toLowerCase();
  const results = useMemo(() => search(normalized), [normalized]);

  const posters = (items: typeof results.movies, limit: number) => (
    <div
      className={`flex flex-wrap gap-3 ${limit === previewSize.Movies ? "max-md:[&>*:nth-child(n+4)]:hidden" : ""}`}
    >
      {items.slice(0, limit).map((title) => (
        <DiscoveryTitleTile title={title} width={88} key={slugify(title.name)} />
      ))}
    </div>
  );

  const sections: { name: Section; count: number; render: (limit: number) => ReactNode }[] = [
    { name: "Movies", count: results.movies.length, render: (limit) => posters(results.movies, limit) },
    { name: "TV Shows", count: results.shows.length, render: (limit) => posters(results.shows, limit) },
    {
      name: "Members",
      count: results.members.length,
      render: (limit) => (
        <div className={pairClass}>
          {results.members.slice(0, limit).map((person) => (
            <Link className={rowClass} href={`/members/${person.username}`} key={person.username}>
              <Avatar hue={person.hue} size="small" className="!size-9" />
              <span className="min-w-0">
                <strong className="block truncate">{person.name}</strong>
                <span className="meta block truncate">@{person.username}</span>
              </span>
            </Link>
          ))}
        </div>
      ),
    },
    {
      name: "Industry People",
      count: results.industry.length,
      render: (limit) => (
        <div className={pairClass}>
          {results.industry.slice(0, limit).map((person) => (
            <Link className={rowClass} href={`/people/${slugify(person.name)}`} key={person.name}>
              <Avatar hue={(person.name.length * 37) % 360} size="small" className="!size-9" />
              <span className="min-w-0">
                <strong className="block truncate">{person.name}</strong>
                <span className="meta block truncate">{person.roles.join(" / ")}</span>
              </span>
            </Link>
          ))}
        </div>
      ),
    },
    {
      name: "Conversations",
      count: results.conversations.length,
      render: (limit) =>
        results.conversations.slice(0, limit).map((conversation) => {
          const title = titleOf(conversation.titleSlug);
          return (
            <Link className={rowClass} href={`/conversations/${conversation.id}`} key={conversation.id}>
              <span className="min-w-0">
                <strong className="line-clamp-2 leading-snug">
                  {conversation.spoiler ? "Spoiler discussion" : conversation.headline}
                </strong>
                <span className="meta block">
                  {title?.name ? `On ${title.name} · ` : ""}
                  {conversation.spoiler && conversation.scope ? `${conversation.scope} · ` : ""}@{conversation.username} ·{" "}
                  {conversation.replies} replies
                </span>
              </span>
            </Link>
          );
        }),
    },
    {
      name: "Collections",
      count: results.collections.length,
      render: (limit) =>
        results.collections.slice(0, limit).map((collection) => (
          <Link className={rowClass} href={`/collections/${slugify(collection.title)}`} key={collection.title}>
            <span className="min-w-0">
              <strong className="block">{collection.title}</strong>
              <span className="meta block">
                {collection.editorial ? "OFFSCRIPT Editorial" : `Community · @${collection.username}`}
                {" · "}
                {collection.titleSlugs.length} titles
              </span>
            </span>
          </Link>
        )),
    },
  ];
  // Only categories with something to show, on All and in the tabs.
  const matched = normalized ? sections.filter((section) => section.count > 0) : [];
  const active = matched.some((section) => section.name === category) ? category : "All";
  const shown = active === "All" ? matched : matched.filter((section) => section.name === active);

  return (
    <PageShell className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:px-4 max-md:pt-[calc(var(--header-height)+24px)]">
      <DisplayText as="h1" className="mb-4 text-[clamp(48px,9vw,120px)]">
        SEARCH
      </DisplayText>
      <input
        className="w-full border-0 border-b border-[#4a4a4a] bg-transparent pb-3 text-[clamp(20px,4vw,48px)] text-inherit focus:border-offscript-lime focus-visible:!outline-none"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Titles, people, conversations"
        aria-label="Search all OFFSCRIPT"
      />
      {matched.length > 0 && (
        // One swipeable row, so filters never stack up on a phone.
        <div
          className="mb-6 mt-2 flex gap-5 overflow-x-auto border-b border-[#333] [scrollbar-width:none] max-md:-mx-4 max-md:px-4"
          role="tablist"
          aria-label="Search categories"
        >
          {(["All", ...matched.map((section) => section.name)] as SearchCategory[]).map((item) => (
            <button
              aria-selected={active === item}
              className={`min-h-11 shrink-0 whitespace-nowrap border-b-2 text-sm font-medium ${
                active === item
                  ? "border-offscript-lime text-offscript-text"
                  : "border-transparent text-offscript-muted"
              }`}
              type="button"
              role="tab"
              key={item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      {!normalized && (
        <div className="mb-10 mt-6 grid gap-6">
          <SearchSuggestions
            heading="Recent"
            terms={["Nosferatu", "Silent horror"]}
            onSelect={(term) => setQuery(term)}
          />
          <SearchSuggestions
            heading="Suggestions"
            terms={[
              "Nosferatu",
              "Sherlock",
              "Thriller",
              "Buster Keaton",
              "Silent horror",
            ]}
            onSelect={(term) => setQuery(term)}
          />
        </div>
      )}

      <div className="max-w-[880px]">
        {shown.map((section) => (
          <section className="mb-8" key={section.name} aria-label={section.name}>
            <div className="mb-2 flex items-center justify-between gap-4">
              <h2 className="m-0 text-[17px] font-semibold">{section.name}</h2>
              {active === "All" && (
                <button
                  type="button"
                  className="min-h-11 shrink-0 text-sm text-offscript-muted underline underline-offset-4 hover:text-offscript-lime"
                  aria-label={`Browse all ${section.name}`}
                  onClick={() => {
                    setCategory(section.name);
                    window.scrollTo({ top: 0 });
                  }}
                >
                  Browse all
                </button>
              )}
            </div>
            {section.render(active === "All" ? previewSize[section.name] : section.count)}
          </section>
        ))}
      </div>

      {normalized && matched.length === 0 && (
        <p className="mono mt-10">No results found for “{query.trim()}”.</p>
      )}
    </PageShell>
  );
}

function SearchSuggestions({
  heading,
  terms,
  onSelect,
}: {
  heading: string;
  terms: string[];
  onSelect: (term: string) => void;
}) {
  return (
    <section>
      <p className="mono mb-3 text-offscript-lime">{heading}</p>
      <div className="flex flex-wrap gap-2">
        {terms.map((term) => (
          <button
            className="mono border border-[#444] px-3 py-1.5 hover:border-offscript-lime"
            key={term}
            onClick={() => onSelect(term)}
            type="button"
          >
            {term}
          </button>
        ))}
      </div>
    </section>
  );
}
