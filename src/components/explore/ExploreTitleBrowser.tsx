"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PageShell } from "@/components/app/PageShell";
import { DisplayText } from "@/components/shared/DisplayText";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { ExploreCategoryNavigation } from "@/components/explore/ExploreCategoryNavigation";
import { BackToTopButton } from "@/components/explore/BackToTopButton";
import { genres } from "@/lib/data/genres";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

type BrowseCategory = "movies" | "shows";

type ExploreTitleBrowserProps = {
  category: BrowseCategory;
  titles: Title[];
  allTitles: Title[];
  filters: Record<string, string>;
  sort: string;
  search: string;
};

const sortOptions = [
  ["trending", "Trending"],
  ["popular", "Popular"],
  ["recent", "Newest"],
  ["rated", "Highest rated"],
  ["recommended", "Recommended"],
  ["discussed", "Most discussed"],
  ["radar", "Under the radar"],
] as const;

export function ExploreTitleBrowser({
  category,
  titles: filteredTitles,
  allTitles,
  filters,
  sort,
  search,
}: ExploreTitleBrowserProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const previousCategory = useRef(category);
  const label = category === "movies" ? "Movies" : "TV Shows";
  const basePath = `/explore/${category}`;

  useEffect(() => {
    if (previousCategory.current === category) return;
    previousCategory.current = category;
    setVisibleCount(12);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [category]);

  const filterHref = (key: string, value?: string) => {
    const params = new URLSearchParams(Object.entries(filters));
    if (search) params.set("q", search);
    if (value === undefined || params.get(key) === value) params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    return `${basePath}${query ? `?${query}` : ""}`;
  };

  const decadeOptions = [
    ...new Set(allTitles.map((title) => `${Math.floor(title.year / 10) * 10}`)),
  ]
    .sort()
    .map((value) => [`${value}s`, value] as const);
  const countryOptions = [
    ...new Set(allTitles.map((title) => title.country).filter(Boolean)),
  ]
    .sort()
    .map((value) => [value!, value!] as const);
  const languageOptions = [
    ...new Set(allTitles.map((title) => title.language).filter(Boolean)),
  ]
    .sort()
    .map((value) => [value!, value!] as const);
  const filterGroups = [
    {
      key: "genre",
      label: "Genre",
      options: genres.map((value) => [value, value]),
    },
    { key: "decade", label: "Release year", options: decadeOptions },
    { key: "country", label: "Country", options: countryOptions },
    { key: "language", label: "Language", options: languageOptions },
    {
      key: "runtime",
      label: "Runtime",
      options: [
        ["Short (under 70 min)", "short"],
        ["Medium (70–100 min)", "medium"],
        ["Long (over 100 min)", "long"],
      ],
    },
    ...(category === "shows"
      ? [
          {
            key: "status",
            label: "Status",
            options: [
              ["Ended", "Ended"],
              ["Ongoing", "Ongoing"],
              ["Cancelled", "Cancelled"],
            ],
          },
        ]
      : []),
    { key: "radar", label: "Discovery", options: [["Under the radar", "1"]] },
    {
      key: "rating",
      label: "Rating",
      options: [
        ["8.5+", "85"],
        ["8+", "80"],
        ["7.5+", "75"],
      ],
    },
    {
      key: "popularity",
      label: "Popularity",
      options: [
        ["Most popular", "high"],
        ["Picking up", "rising"],
      ],
    },
  ];

  return (
    <PageShell>
      <section>
        <DisplayText
          as="h1"
          className="mt-[6px] -ml-[.03em] text-[clamp(64px,11.5vw,180px)] leading-[.8] max-md:text-[64px]"
        >
          {label}
          <b className="text-offscript-lime">.</b>
        </DisplayText>
      </section>

      <ExploreCategoryNavigation
        active={category}
        previewLinks
      />

      <section className="py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
          <button
            aria-expanded={filtersOpen}
            className={`border-b-2 py-1.5 font-mono text-sm ${
              filtersOpen
                ? "border-offscript-lime text-offscript-lime"
                : "border-[#555]"
            }`}
            onClick={() => setFiltersOpen((open) => !open)}
            type="button"
          >
            {filtersOpen ? "Close filters" : "Filters"}
          </button>
          <form action={basePath} className="flex items-center gap-3">
            {Object.entries(filters)
              .filter(([key]) => key !== "sort")
              .map(([key, value]) => (
                <input key={key} name={key} type="hidden" value={value} />
              ))}
            {search && <input name="q" type="hidden" value={search} />}
            <label className="mono flex items-center gap-2">
              Sort
              <select
                className="border-b border-[#555] bg-transparent py-1 text-offscript-text"
                defaultValue={sort}
                name="sort"
                onChange={(event) => event.currentTarget.form?.requestSubmit()}
              >
                {sortOptions.map(([value, name]) => (
                  <option className="bg-[#171717]" key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </form>
          <span className="mono">{filteredTitles.length} results</span>
        </div>

        {filtersOpen && (
          <div className="mb-7 grid gap-5 border-y border-[#333] py-5">
            {filterGroups.map((group) => (
              <div
                aria-label={`${group.label} filters`}
                key={group.key}
                role="group"
              >
                <p className="mono mb-2">{group.label}</p>
                <div className="flex flex-wrap gap-2">
                  {group.options.map(([name, value]) => (
                    <Link
                      aria-pressed={filters[group.key] === value}
                      className={`mono border px-3 py-1.5 no-underline ${
                        filters[group.key] === value
                          ? "border-offscript-lime text-offscript-lime"
                          : "border-[#444] hover:border-offscript-lime"
                      }`}
                      href={filterHref(group.key, value)}
                      key={value}
                    >
                      {name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <form action={basePath} className="mb-5 flex max-w-[620px] items-center gap-2">
          {Object.entries(filters)
            .filter(([key]) => key !== "sort")
            .map(([key, value]) => (
              <input key={key} name={key} type="hidden" value={value} />
            ))}
          {filters.sort && <input name="sort" type="hidden" value={filters.sort} />}
          <label className="sr-only" htmlFor="explore-title-search">
            Search {label.toLowerCase()}
          </label>
          <input
            className="w-full border-0 border-b border-[#444] bg-transparent py-1.5 text-sm outline-none focus:border-offscript-lime"
            defaultValue={search}
            id="explore-title-search"
            name="q"
            placeholder={`Search ${label.toLowerCase()}`}
            type="search"
          />
          <button
            className="text-xs text-offscript-muted underline underline-offset-4"
            type="submit"
          >
            Search
          </button>
        </form>

        {Object.keys(filters).some((key) => key !== "sort") && (
          <div className="mb-6 flex flex-wrap gap-2">
            {Object.entries(filters)
              .filter(([key]) => key !== "sort")
              .map(([key, value]) => (
                <Link
                  className="mono border border-offscript-lime px-3 py-1.5 text-offscript-lime no-underline"
                  href={filterHref(key)}
                  key={key}
                >
                  {key === "radar"
                    ? "Under the radar"
                    : `${key[0].toUpperCase()}${key.slice(1)}: ${value}`}
                  {" ×"}
                </Link>
              ))}
            <Link
              className="mono ml-2 text-offscript-muted"
              href={
                filters.sort
                  ? `${basePath}?sort=${encodeURIComponent(filters.sort)}`
                  : basePath
              }
            >
              Clear all
            </Link>
          </div>
        )}

        {filteredTitles.length ? (
          <>
            <div className="flex flex-wrap items-start gap-[clamp(14px,3vw,40px)]">
              {filteredTitles.slice(0, visibleCount).map((title) => (
                <DiscoveryTitleTile
                  title={title}
                  width={150}
                  key={slugify(title.name)}
                />
              ))}
            </div>
            {visibleCount < filteredTitles.length && (
              <div className="mt-10 text-center">
                <button
                  className="border-b-2 border-offscript-lime py-2 font-mono text-sm"
                  onClick={() => setVisibleCount((count) => count + 12)}
                  type="button"
                >
                  Load more
                </button>
              </div>
            )}
          </>
        ) : (
          <p className="mono py-8">
            Nothing matches those filters. Try removing one.
          </p>
        )}
      </section>
      <BackToTopButton />
    </PageShell>
  );
}
