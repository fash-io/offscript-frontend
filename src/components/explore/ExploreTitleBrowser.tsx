"use client";

import { useState } from "react";
import Link from "next/link";
import { DisplayText } from "@/components/shared/DisplayText";
import { LeadText } from "@/components/shared/LeadText";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { ExploreCategoryNavigation } from "@/components/explore/ExploreCategoryNavigation";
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
};

const sortOptions = [
  ["recommended", "Recommended"],
  ["popular", "Popular"],
  ["discussed", "Most discussed"],
  ["recent", "Recently released"],
  ["trending", "Trending"],
  ["radar", "Under the radar"],
] as const;

export function ExploreTitleBrowser({
  category,
  titles: filteredTitles,
  allTitles,
  filters,
  sort,
}: ExploreTitleBrowserProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const label = category === "movies" ? "Movies" : "TV Shows";
  const basePath = `/explore/${category}`;

  const filterHref = (key: string, value?: string) => {
    const params = new URLSearchParams(Object.entries(filters));
    if (value === undefined || params.get(key) === value) params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    return `${basePath}${query ? `?${query}` : ""}`;
  };

  const decadeOptions = [
    ...new Set(
      allTitles.map((title) => `${Math.floor(title.year / 10) * 10}`),
    ),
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
    { key: "genre", label: "Genre", options: genres.map((value) => [value, value]) },
    { key: "decade", label: "Decade", options: decadeOptions },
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
            ],
          },
        ]
      : []),
    { key: "radar", label: "Discovery", options: [["Under the radar", "1"]] },
  ];

  return (
    <main className="min-h-screen pb-[120px]">
      <section className="px-[clamp(16px,4vw,48px)] pb-5 pt-[clamp(28px,4vw,56px)]">
        <p className="mono mt-3 mb-3 text-offscript-lime">
          OFFSCRIPT / DISCOVER / BROWSE
        </p>
        <DisplayText
          as="h1"
          className="mt-[6px] -ml-[.03em] text-[clamp(64px,11.5vw,150px)] leading-[.8] max-md:text-[64px]"
        >
          {label}<b className="text-offscript-lime">.</b>
        </DisplayText>
        <LeadText className="mt-4 max-w-[34ch] !text-[clamp(18px,2.2vw,26px)]">
          Find something worth watching. Browse the catalogue your way.
        </LeadText>
      </section>

      <ExploreCategoryNavigation active={category} />

      <section className="px-[clamp(16px,4vw,48px)] py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
          <button
            aria-expanded={filtersOpen}
            className={`border-b-2 py-1.5 font-mono text-sm ${
              filtersOpen ? "border-offscript-lime text-offscript-lime" : "border-[#555]"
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
          <p className="mono py-8">Nothing matches those filters. Try removing one.</p>
        )}
      </section>
    </main>
  );
}
