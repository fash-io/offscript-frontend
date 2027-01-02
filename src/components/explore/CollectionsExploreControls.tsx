"use client";

import Link from "next/link";
import { useState } from "react";

type DimensionKey = "genre" | "mood" | "topic" | "theme";

type Props = {
  search: string;
  genre?: string;
  mood?: string;
  topic?: string;
  theme?: string;
  created?: string;
  sort: string;
  resultCount: number;
  dimensionOptions: Record<DimensionKey, readonly string[]>;
};

export function CollectionsExploreControls({
  search,
  genre,
  mood,
  topic,
  theme,
  created,
  sort,
  resultCount,
  dimensionOptions,
}: Props) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const active = { genre, mood, topic, theme };
  const hrefFor = (key: string, option: string) => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (genre) params.set("genre", genre);
    if (mood) params.set("mood", mood);
    if (topic) params.set("topic", topic);
    if (theme) params.set("theme", theme);
    if (created) params.set("created", created);
    if (sort !== "Featured") params.set("collectionSort", sort);
    if (params.get(key) === option) params.delete(key);
    else params.set(key, option);
    const query = params.toString();
    return `/explore/collections${query ? `?${query}` : ""}`;
  };
  const sortHref = (value: string) => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (genre) params.set("genre", genre);
    if (mood) params.set("mood", mood);
    if (topic) params.set("topic", topic);
    if (theme) params.set("theme", theme);
    if (created) params.set("created", created);
    if (value !== "Featured") params.set("collectionSort", value);
    const query = params.toString();
    return `/explore/collections${query ? `?${query}` : ""}`;
  };

  return (
    <div className="mt-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
        <button
          aria-expanded={filtersOpen}
          className={`border-b-2 py-1.5 font-mono text-sm ${
            filtersOpen
              ? "border-offscript-lime text-offscript-lime"
              : "border-[#555]"
          }`}
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          {filtersOpen ? "Close filters" : "Filters"}
        </button>
        <label className="mono flex items-center gap-2">
          Sort
          <select
            className="border-b border-[#555] bg-transparent py-1 text-offscript-text"
            defaultValue={sort}
            onChange={(event) =>
              window.location.assign(sortHref(event.currentTarget.value))
            }
          >
            {["Featured", "Newest added", "A–Z", "Most titles"].map(
              (option) => (
                <option className="bg-[#171717]" key={option}>
                  {option}
                </option>
              ),
            )}
          </select>
        </label>
        <span className="mono">{resultCount} results</span>
      </div>
      {filtersOpen && (
        <div className="mb-7 grid gap-5 border-y border-[#333] py-5">
          {(Object.keys(dimensionOptions) as DimensionKey[]).map((key) => (
            <div aria-label={`${key} filters`} key={key} role="group">
              <p className="mono mb-2 capitalize">{key}</p>
              <div className="flex flex-wrap gap-2">
                {dimensionOptions[key].map((option) => (
                  <Link
                    aria-pressed={
                      active[key] === option ||
                      (!active[key] && option === "All")
                    }
                    className={`mono border px-3 py-1.5 no-underline ${
                      active[key] === option ||
                      (!active[key] && option === "All")
                        ? "border-offscript-lime text-offscript-lime"
                        : "border-[#444] hover:border-offscript-lime"
                    }`}
                    href={hrefFor(key, option === "All" ? "" : option)}
                    key={option}
                  >
                    {option}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <div>
            <p className="mono mb-2">Created by</p>
            <div className="flex flex-wrap gap-2">
              {["Everyone", "People you follow"].map((option) => (
                <Link
                  aria-pressed={created === option}
                  className={`mono border px-3 py-1.5 no-underline ${
                    created === option
                      ? "border-offscript-lime text-offscript-lime"
                      : "border-[#444] hover:border-offscript-lime"
                  }`}
                  href={hrefFor("created", option)}
                  key={option}
                >
                  {option}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
