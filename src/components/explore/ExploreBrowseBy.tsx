"use client";

import Link from "next/link";
import { useState } from "react";
import { genres } from "@/lib/data/genres";
import { titles } from "@/lib/data/titles";

const movieTitles = titles.filter((title) => title.kind === "Film");
const decades = [
  ...new Set(
    movieTitles.map((title) => `${Math.floor(title.year / 10) * 10}s`),
  ),
].sort();
const countries = [
  ...new Set(movieTitles.map((title) => title.country).filter(Boolean)),
].sort();
const languages = [
  ...new Set(movieTitles.map((title) => title.language).filter(Boolean)),
].sort();

const browseGroups = [
  {
    label: "Genre",
    param: "genre",
    options: genres.map((value) => ({ label: value, value })),
  },
  {
    label: "Decade",
    param: "decade",
    options: decades.map((value) => ({ label: value, value })),
  },
  {
    label: "Country",
    param: "country",
    options: countries.map((value) => ({ label: value, value: value! })),
  },
  {
    label: "Language",
    param: "language",
    options: languages.map((value) => ({ label: value, value: value! })),
  },
  {
    label: "Runtime",
    param: "runtime",
    options: [
      { label: "Short (under 70 min)", value: "short" },
      { label: "Medium (70–100 min)", value: "medium" },
      { label: "Long (over 100 min)", value: "long" },
    ],
  },
] as const;

export function ExploreBrowseBy() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-x-[18px] gap-y-2">
        <span className="mono">Or browse by</span>
        {browseGroups.map((group) => (
          <button
            aria-expanded={openGroup === group.label}
            className={`mono border-b pb-0.5 ${
              openGroup === group.label
                ? "border-offscript-lime text-offscript-lime"
                : "border-transparent text-offscript-text"
            }`}
            key={group.label}
            onClick={() =>
              setOpenGroup((current) =>
                current === group.label ? null : group.label,
              )
            }
            type="button"
          >
            {group.label}
          </button>
        ))}
        <span className="mono">TV:</span>
        <Link className="mono no-underline" href="/explore/shows?status=Ended">
          Ended
        </Link>
        <Link
          className="mono no-underline"
          href="/explore/shows?status=Ongoing"
        >
          Ongoing
        </Link>
        <Link className="mono no-underline" href="/explore/shows?runtime=short">
          Short episodes
        </Link>
      </div>
      {browseGroups.map((group) =>
        openGroup === group.label ? (
          <div
            aria-label={`${group.label} filters`}
            className="mt-3 flex flex-wrap gap-2"
            key={group.label}
            role="group"
          >
            {group.options.map((option) => (
              <Link
                className="mono border border-[#444] px-3 py-1.5 text-offscript-text no-underline hover:border-offscript-lime"
                href={`/explore/movies?${group.param}=${encodeURIComponent(option.value)}`}
                key={option.value}
              >
                {option.label}
              </Link>
            ))}
          </div>
        ) : null,
      )}
    </div>
  );
}
