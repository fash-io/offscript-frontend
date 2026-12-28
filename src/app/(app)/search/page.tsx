"use client";

import { Suspense, useMemo, useState } from "react";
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
import { routes } from "@/lib/constants/routes";
import { PageShell } from "@/components/app/PageShell";

type SearchCategory =
  | "All"
  | "Titles"
  | "People"
  | "Conversations"
  | "Collections";

const categories: SearchCategory[] = [
  "All",
  "Titles",
  "People",
  "Conversations",
  "Collections",
];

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

  const results = useMemo(() => {
    const matchesText = (...values: (string | undefined)[]) =>
      !normalized ||
      values.some((value) => value?.toLowerCase().includes(normalized));
    const matchingTitles = titles.filter((title) => {
      const slug = slugify(title.name);
      const show = series.find((item) => item.slug === slug);
      return matchesText(
        title.name,
        title.kind,
        title.synopsis,
        title.director,
        title.country,
        title.language,
        ...(show?.genres ?? titleGenres[slug] ?? []),
        (show?.genres ?? titleGenres[slug] ?? []).join(" "),
      );
    });
    const matchingIndustry = industryPeople.filter((person) =>
      matchesText(person.name, ...person.roles),
    );
    const matchingCommunity = communityPeople.filter((person) =>
      matchesText(person.username, person.name, person.bio, ...person.genres),
    );
    const matchingConversations = allConversations.filter((conversation) => {
      const title = titles.find(
        (item) => slugify(item.name) === conversation.titleSlug,
      );
      return matchesText(
        conversation.headline,
        conversation.username,
        title?.name,
      );
    });
    const matchingCollections = allCollections.filter((collection) =>
      matchesText(
        collection.title,
        collection.description,
        collection.username,
      ),
    );

    return {
      movies: matchingTitles
        .filter((title) => title.kind === "Film")
        .slice(0, 20),
      shows: matchingTitles
        .filter((title) => title.kind === "Series")
        .slice(0, 20),
      industry: matchingIndustry.slice(0, 20),
      community: matchingCommunity.slice(0, 20),
      conversations: matchingConversations.slice(0, 20),
      collections: matchingCollections.slice(0, 20),
    };
  }, [normalized]);

  const showTitles = category === "All" || category === "Titles";
  const showPeople = category === "All" || category === "People";
  const showConversations = category === "All" || category === "Conversations";
  const showCollections = category === "All" || category === "Collections";
  const hasResults =
    (showTitles && (results.movies.length > 0 || results.shows.length > 0)) ||
    (showPeople &&
      (results.industry.length > 0 || results.community.length > 0)) ||
    (showConversations && results.conversations.length > 0) ||
    (showCollections && results.collections.length > 0);
  const industryResults =
    normalized || category === "People"
      ? results.industry
      : results.industry.slice(0, 12);

  return (
    <PageShell className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:px-4 max-md:pt-[calc(var(--header-height)+36px)]">
      <DisplayText as="h1" className="mb-6 text-[clamp(48px,9vw,120px)]">
        SEARCH
      </DisplayText>
      <input
        className="w-full border-0 border-b border-[#4a4a4a] bg-transparent pb-3 text-[clamp(24px,4vw,48px)] text-inherit outline-none"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Titles, people, conversations, collections"
        aria-label="Search all OFFSCRIPT"
      />
      <div
        className="my-5 flex flex-wrap gap-5 border-b border-[#333]"
        role="tablist"
        aria-label="Search categories"
      >
        {categories.map((item) => (
          <button
            aria-selected={category === item}
            className={`border-b-2 pb-2 font-mono text-xs ${
              category === item
                ? "border-offscript-lime text-offscript-lime"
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
      {!normalized && (
        <div className="mb-10 grid gap-6">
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

      {normalized && showTitles && results.movies.length > 0 && (
        <section className="mb-12">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <p className="mono text-offscript-lime">Movies</p>
            {(category === "All" || category === "Titles") && (
              <Link
                className="mono text-offscript-muted"
                href="/explore/movies"
              >
                Browse all ↗
              </Link>
            )}
          </div>
          <div className="flex flex-wrap gap-5">
            {results.movies.map((title) => (
              <DiscoveryTitleTile
                title={title}
                width={100}
                key={slugify(title.name)}
              />
            ))}
          </div>
        </section>
      )}

      {normalized && showTitles && results.shows.length > 0 && (
        <section className="mb-12">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <p className="mono text-offscript-lime">TV Shows</p>
            {(category === "All" || category === "Titles") && (
              <Link className="mono text-offscript-muted" href="/explore/shows">
                Browse all ↗
              </Link>
            )}
          </div>
          <div className="flex flex-wrap gap-5">
            {results.shows.map((title) => (
              <DiscoveryTitleTile
                title={title}
                width={100}
                key={slugify(title.name)}
              />
            ))}
          </div>
        </section>
      )}

      {normalized &&
        showPeople &&
        (results.industry.length > 0 || results.community.length > 0) && (
          <section className="mb-12">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <p className="mono text-offscript-lime">People</p>
              {(category === "All" || category === "People") && (
                <Link
                  className="mono text-offscript-muted"
                  href={routes.people}
                >
                  Browse all ↗
                </Link>
              )}
            </div>
            {results.industry.length > 0 && (
              <>
                <p className="mono mb-3">Industry</p>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3 max-md:grid-cols-1">
                  {industryResults.map((person) => (
                    <Link
                      className="flex items-center gap-3 border-t border-[#333] py-3 no-underline"
                      href={`/people/${slugify(person.name)}`}
                      key={person.name}
                    >
                      <Avatar
                        hue={(person.name.length * 37) % 360}
                        size="small"
                      />
                      <span>
                        <strong>{person.name}</strong>
                        <span className="mono block">
                          {person.roles.join(" / ")}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}
            {results.community.length > 0 && (
              <>
                <p className="mono mb-3 mt-8">Community</p>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3 max-md:grid-cols-111">
                  {results.community.map((person) => (
                    <Link
                      className="flex items-center gap-3 border-t border-[#333] py-3 no-underline"
                      href={`/members/${person.username}`}
                      key={person.username}
                    >
                      <Avatar hue={person.hue} size="small" />
                      <span>
                        <strong>@{person.username}</strong>
                        <span className="mono block">{person.name}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

      {normalized && showConversations && results.conversations.length > 0 && (
        <section className="mb-12">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <p className="mono text-offscript-lime">Conversations</p>
            {category === "All" && (
              <Link className="mono text-offscript-muted" href="/conversations">
                Browse all ↗
              </Link>
            )}
          </div>
          <div className="grid gap-3">
            {results.conversations.map((conversation) => {
              const title = titles.find(
                (item) => slugify(item.name) === conversation.titleSlug,
              );
              return (
                <Link
                  className="border-t border-[#333] py-4 no-underline"
                  href={`/conversations/${conversation.id}`}
                  key={conversation.id}
                >
                  <DisplayText
                    as="span"
                    className="text-[clamp(24px,4vw,42px)]"
                  >
                    {conversation.headline}
                  </DisplayText>
                  <span className="mono mt-2 block">
                    {title?.name ? `On ${title.name} · ` : ""}@
                    {conversation.username} · {conversation.replies} replies
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {normalized && showCollections && results.collections.length > 0 && (
        <section className="mb-12">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <p className="mono text-offscript-lime">Collections</p>
            {category === "All" && (
              <Link
                className="mono text-offscript-muted"
                href="/explore/collections"
              >
                Browse all ↗
              </Link>
            )}
          </div>
          <div className="grid gap-3">
            {results.collections.map((collection) => (
              <Link
                className="border-t border-[#333] py-4 no-underline"
                href={`/collections/${slugify(collection.title)}`}
                key={collection.title}
              >
                <strong className="text-xl">{collection.title}</strong>
                <span className="mono mt-1 block">
                  {collection.editorial
                    ? "OFFSCRIPT Editorial"
                    : `Community · @${collection.username}`}
                  {" · "}
                  {collection.titleSlugs.length} titles
                </span>
                {collection.description && (
                  <span className="mono mt-2 block text-offscript-muted">
                    {collection.description}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {normalized && !hasResults && (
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
