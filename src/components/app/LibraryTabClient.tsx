"use client";

import Link from "next/link";
import { useState } from "react";
import {
  usePrototypeState,
  type TitleAction,
} from "@/components/providers/PrototypeStateProvider";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import { MembersOnly } from "@/components/app/MembersOnly";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import { allCollections } from "@/lib/data/collections";
import { titles } from "@/lib/data/titles";
import { getSeriesProgress, getSeriesBySlug } from "@/lib/utils/series";
import { slugify } from "@/lib/utils/slug";
import type { Title } from "@/lib/types/title";

const tabs = [
  ["watchlist", "Watchlist"],
  ["watching", "Currently Watching"],
  ["watched", "Watched"],
  ["collections", "Collections"],
] as const;
type LibraryTab = (typeof tabs)[number][0];
type LibraryFilter = "all" | "movies" | "tv";
type LibrarySort = "added" | "alpha" | "year";
const menuItemClass =
  "px-3 py-2.5 text-left text-sm text-offscript-muted hover:bg-[#333] hover:text-offscript-text";

export default function LibraryTabClient({
  tab: requestedTab,
}: {
  tab: string;
}) {
  const {
    loggedIn,
    titles: library,
    savedCollections,
    toggleTitleAction,
    previewEmpty,
  } = usePrototypeState();
  const { watchedEpisodes } = useSeriesProgress();
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [sort, setSort] = useState<LibrarySort>("added");
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  if (!loggedIn) return <MembersOnly pageName="Library" />;

  const tab: LibraryTab = tabs.some(([key]) => key === requestedTab)
    ? (requestedTab as LibraryTab)
    : "watchlist";
  const entries = library[tab === "collections" ? "watchlist" : tab];
  const all = (previewEmpty.library ? [] : [...entries])
    .reverse()
    .map((slug) => titles.find((title) => slugify(title.name) === slug))
    .filter((title): title is Title => Boolean(title));
  const filtered = all
    .filter(
      (title) =>
        filter === "all" ||
        (filter === "movies" ? title.kind === "Film" : title.kind === "Series"),
    )
    .sort((left, right) =>
      sort === "alpha"
        ? left.name.localeCompare(right.name)
        : sort === "year"
          ? right.year - left.year
          : 0,
    );
  const saved = previewEmpty.library
    ? []
    : allCollections.filter((collection) =>
        savedCollections.has(slugify(collection.title)),
      );
  const counts: Record<LibraryTab, number> = {
    watchlist: library.watchlist.size,
    watching: library.watching.size,
    watched: library.watched.size,
    collections: saved.length,
  };

  const moveTitle = (slug: string, destination: TitleAction | "remove") => {
    setOpenMenu(null);
    if (tab === "collections") return;
    if (destination === "remove") {
      if (library[tab].has(slug)) toggleTitleAction(slug, tab);
      return;
    }
    if (destination === tab) return;
    if (library[tab].has(slug)) toggleTitleAction(slug, tab);
    if (!library[destination].has(slug)) toggleTitleAction(slug, destination);
  };

  const emptyCopy: Record<
    LibraryTab,
    { title: string; description: string; action: string; href: string }
  > = {
    watchlist: {
      title: "Nothing saved yet.",
      description:
        "Your watchlist is where titles wait their turn. Save something from Explore or from any title page.",
      action: "Explore titles",
      href: "/explore",
    },
    watching: {
      title: "Nothing on right now.",
      description:
        "Start something from your watchlist and track it here. TV shows keep their place by episode.",
      action: "Open Watchlist",
      href: "/library/watchlist",
    },
    watched: {
      title: "No history yet.",
      description:
        "Titles you finish land here. It’s private and it’s not a review.",
      action: "Open Watchlist",
      href: "/library/watchlist",
    },
    collections: {
      title: "No collections yet.",
      description:
        "Collections are curated groups of titles, not folders. Save one you like, or make your own.",
      action: "Browse Explore",
      href: "/explore",
    },
  };

  return (
    <main className="min-h-screen px-page-gutter pb-[calc(120px+env(safe-area-inset-bottom,0px))] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
      <div className="mx-auto max-w-[1084px]">
        <DisplayText as="h1" className="text-[clamp(56px,11vw,140px)]">
          Library<span className="text-offscript-lime">.</span>
        </DisplayText>
        <p className="why mt-1.5">
          Your personal entertainment space. Private by default.
        </p>

        <nav
          className="my-[26px] mb-[22px] flex gap-[clamp(18px,3.4vw,40px)] overflow-x-auto border-b-0 [scrollbar-width:none]"
          aria-label="Library sections"
        >
          {tabs.map(([key, label]) => (
            <Link
              className="flex-none whitespace-nowrap border-b-[3px] border-transparent py-2 font-display text-[clamp(26px,4.2vw,46px)] font-black uppercase leading-none tracking-[.01em] text-offscript-muted no-underline transition-colors hover:text-offscript-text [font-stretch:62%] aria-[current=page]:border-offscript-lime aria-[current=page]:text-offscript-text max-md:text-[clamp(24px,7vw,36px)]"
              aria-current={tab === key ? "page" : undefined}
              href={`/library/${key}`}
              key={key}
            >
              {label}
              <span className="mono ml-1 text-[12px]">{counts[key]}</span>
            </Link>
          ))}
        </nav>

        {tab !== "collections" && all.length > 0 && (
          <div className="mb-[26px] flex flex-wrap items-center justify-between gap-3.5">
            <div className="flex gap-2 overflow-x-auto">
              {(
                [
                  ["all", "All"],
                  ["movies", "Movies"],
                  ["tv", "TV Shows"],
                ] as const
              ).map(([key, label]) => (
                <button
                  className={`rounded-[3px] border px-[13px] py-[6px] text-[13px] ${
                    filter === key
                      ? "border-offscript-text bg-offscript-text text-offscript-background"
                      : "border-[#333] text-offscript-muted hover:border-[#666] hover:text-offscript-text"
                  }`}
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="mono flex items-center gap-2">
              Sort
              <select
                className="border border-[#333] bg-offscript-surface p-1.5 text-offscript-text"
                value={sort}
                onChange={(event) => setSort(event.target.value as LibrarySort)}
              >
                <option value="added">Recently Added</option>
                <option value="alpha">Alphabetical</option>
                <option value="year">Release Year</option>
              </select>
            </label>
          </div>
        )}

        {tab === "collections" ? (
          saved.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
              {saved.map((collection) => (
                <Link
                  className="grid gap-2 text-inherit no-underline"
                  href={`/collections/${slugify(collection.title)}`}
                  key={collection.title}
                >
                  <span className="flex h-[120px] overflow-hidden bg-offscript-surface p-3">
                    {collection.titleSlugs.slice(0, 4).map((slug, index) => {
                      const title = titles.find(
                        (item) => slugify(item.name) === slug,
                      );
                      return title ? (
                        <span
                          className={`relative h-full w-14 shrink-0 overflow-hidden border-2 border-offscript-surface ${
                            index ? "-ml-[10px]" : ""
                          }`}
                          key={slug}
                        >
                          <Artwork title={title} />
                        </span>
                      ) : null;
                    })}
                  </span>
                  <strong className="text-[15px] leading-[1.3]">
                    {collection.title}
                  </strong>
                  <span className="mono">
                    {collection.titleSlugs.length} titles · Collection
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyLibraryState tab={tab} copy={emptyCopy[tab]} />
          )
        ) : filtered.length ? (
          <div className="grid grid-flow-dense grid-cols-6 items-end gap-x-5 gap-y-[30px] max-[1100px]:grid-cols-4 max-[900px]:grid-cols-2 max-[420px]:gap-x-3 max-[420px]:gap-y-6">
            {filtered.map((title) => {
              const slug = slugify(title.name);
              const isWide = title.shape === "l";
              const target =
                title.kind === "Series" ? `/series/${slug}` : `/film/${slug}`;
              const seriesEntry =
                tab === "watching" && title.kind === "Series"
                  ? getSeriesBySlug(slug)
                  : undefined;
              const progress = seriesEntry
                ? getSeriesProgress(
                    seriesEntry.details,
                    watchedEpisodes(seriesEntry.details.slug),
                  )
                : undefined;

              return (
                <article
                  className={`relative grid min-w-0 content-end gap-[3px] ${
                    isWide ? "col-span-2" : ""
                  }`}
                  key={slug}
                >
                  <Link
                    className="group mb-1.5 block"
                    href={target}
                    aria-label={`Open ${title.name}`}
                  >
                    <Artwork title={title} variant={title.shape} />
                  </Link>
                  <strong className="text-[15px] leading-[1.3]">
                    {title.name}
                  </strong>
                  <span className="mono">
                    {title.year} ·{" "}
                    {title.kind === "Series" ? "TV Show" : "Film"}
                  </span>
                  {progress && (
                    <>
                      <span className="mono mt-1">
                        {progress.watched} of {progress.total} episodes watched
                      </span>
                      <div
                        className="mt-1 h-[3px] bg-[#333]"
                        role="progressbar"
                        aria-label={`${title.name} watched episodes`}
                        aria-valuemin={0}
                        aria-valuemax={progress.total}
                        aria-valuenow={progress.watched}
                      >
                        <i
                          className="block h-full bg-offscript-lime"
                          style={{
                            width: `${
                              progress.total
                                ? (progress.watched / progress.total) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </>
                  )}
                  <div className="relative mt-1">
                    <button
                      className="text-sm text-offscript-muted underline decoration-[#555] underline-offset-4 hover:text-offscript-text"
                      type="button"
                      aria-expanded={openMenu === slug}
                      aria-haspopup="menu"
                      onClick={() =>
                        setOpenMenu((current) =>
                          current === slug ? null : slug,
                        )
                      }
                    >
                      Manage
                    </button>
                    {openMenu === slug && (
                      <div
                        className="absolute left-0 top-full z-[8] flex min-w-[220px] flex-col border border-[#333] bg-offscript-surface shadow-[0_16px_40px_rgba(0,0,0,.4)]"
                        role="menu"
                      >
                        <Link
                          className={`${menuItemClass} no-underline`}
                          href={target}
                          role="menuitem"
                          onClick={() => setOpenMenu(null)}
                        >
                          Open title
                        </Link>
                        {tab === "watchlist" && (
                          <button
                            className={menuItemClass}
                            type="button"
                            role="menuitem"
                            onClick={() => moveTitle(slug, "watching")}
                          >
                            Mark as Currently Watching
                          </button>
                        )}
                        {tab === "watching" && (
                          <button
                            className={menuItemClass}
                            type="button"
                            role="menuitem"
                            onClick={() => moveTitle(slug, "watched")}
                          >
                            Mark as Watched
                          </button>
                        )}
                        {tab === "watched" && (
                          <button
                            className={menuItemClass}
                            type="button"
                            role="menuitem"
                            onClick={() => moveTitle(slug, "watching")}
                          >
                            Move to Currently Watching
                          </button>
                        )}
                        {tab !== "watchlist" && (
                          <button
                            className={menuItemClass}
                            type="button"
                            role="menuitem"
                            onClick={() => moveTitle(slug, "watchlist")}
                          >
                            Move to Watchlist
                          </button>
                        )}
                        {tab === "watchlist" && (
                          <button
                            className={menuItemClass}
                            type="button"
                            role="menuitem"
                            onClick={() => moveTitle(slug, "watched")}
                          >
                            Mark as Watched
                          </button>
                        )}
                        <button
                          className={menuItemClass}
                          type="button"
                          role="menuitem"
                          onClick={() => moveTitle(slug, "remove")}
                        >
                          {tab === "watchlist"
                            ? "Remove from Watchlist"
                            : tab === "watched"
                              ? "Remove from Watched"
                              : "Remove"}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : all.length > 0 ? (
          <EmptyLibraryState
            tab={tab}
            copy={{
              title: "Nothing matches that filter.",
              description: "Try a different format or clear the filter.",
              action: "Show everything",
              href: "#",
            }}
            onAction={() => setFilter("all")}
          />
        ) : (
          <EmptyLibraryState tab={tab} copy={emptyCopy[tab]} />
        )}
      </div>
    </main>
  );
}

function EmptyLibraryState({
  tab,
  copy,
  onAction,
}: {
  tab: LibraryTab;
  copy: { title: string; description: string; action: string; href: string };
  onAction?: () => void;
}) {
  const sectionName =
    tab === "collections"
      ? "Collections"
      : tabs.find(([key]) => key === tab)?.[1];

  return (
    <div className="max-w-[560px] py-[clamp(28px,6vw,72px)]">
      <p className="mono text-offscript-lime">{sectionName}</p>
      <DisplayText
        as="h2"
        className="mb-3 mt-[10px] text-[clamp(30px,5vw,56px)]"
      >
        {copy.title}
      </DisplayText>
      <p className="mb-[18px] text-offscript-muted">{copy.description}</p>
      {onAction ? (
        <button
          className="rounded-[3px] border border-offscript-text px-4 py-[7px] text-[13px] hover:bg-offscript-text hover:text-offscript-background"
          type="button"
          onClick={onAction}
        >
          {copy.action}
        </button>
      ) : (
        <Link
          className="inline-block rounded-[3px] border border-offscript-text px-4 py-[7px] text-[13px] no-underline hover:bg-offscript-text hover:text-offscript-background"
          href={copy.href}
        >
          {copy.action}
        </Link>
      )}
      {tab === "collections" && (
        <button
          className="ml-3 text-sm text-offscript-muted underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          disabled
          title="Collection creation is not available in this prototype"
        >
          Create a collection · coming soon
        </button>
      )}
    </div>
  );
}
