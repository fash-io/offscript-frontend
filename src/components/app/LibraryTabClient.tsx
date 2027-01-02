"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  usePrototypeState,
  type TitleAction,
} from "@/components/providers/PrototypeStateProvider";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import { MembersOnly } from "@/components/app/MembersOnly";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import { CollectionBrowser } from "@/components/library/CollectionBrowser";
import { TitleMenu, type MenuAction } from "@/components/library/TitleMenu";
import { Toast } from "@/components/overlays/Toast";
import { allCollections, myCollections } from "@/lib/data/collections";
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
type LibrarySort = "added" | "alpha" | "year" | "progress";
type TitleTab = Exclude<LibraryTab, "collections">;

const sortOptions: Record<TitleTab, [LibrarySort, string][]> = {
  watchlist: [
    ["added", "Recently Added"],
    ["alpha", "Alphabetical"],
    ["year", "Release Year"],
  ],
  watching: [
    ["added", "Recently Started"],
    ["progress", "Most Progress"],
    ["alpha", "Alphabetical"],
  ],
  watched: [
    ["added", "Recently Watched"],
    ["alpha", "Alphabetical"],
    ["year", "Release Year"],
  ],
};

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
  const { watchedEpisodes, toggleSeries } = useSeriesProgress();
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [sorts, setSorts] = useState<Record<TitleTab, LibrarySort>>({
    watchlist: "added",
    watching: "added",
    watched: "added",
  });
  const [notice, setNotice] = useState("");
  const sections = useRef<HTMLElement>(null);

  // On phones the section row scrolls; keep the current one in view.
  useEffect(() => {
    const nav = sections.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    const overflow =
      active.getBoundingClientRect().right - nav.getBoundingClientRect().right;
    if (overflow > 0) nav.scrollLeft += overflow;
  }, [requestedTab, loggedIn]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!loggedIn) return <MembersOnly pageName="Library" />;

  const tab: LibraryTab = tabs.some(([key]) => key === requestedTab)
    ? (requestedTab as LibraryTab)
    : "watchlist";
  const titleTab: TitleTab = tab === "collections" ? "watchlist" : tab;
  const sort = sorts[titleTab];
  const entries = library[titleTab];
  const progressFor = (slug: string) => {
    const entry = getSeriesBySlug(slug);
    return entry
      ? getSeriesProgress(entry.details, watchedEpisodes(entry.details.slug))
      : undefined;
  };
  const fraction = (title: Title) => {
    const progress = progressFor(slugify(title.name));
    return progress?.total ? progress.watched / progress.total : 0;
  };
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
          : sort === "progress"
            ? fraction(right) - fraction(left)
            : 0,
    );
  const saved = previewEmpty.library
    ? []
    : [...savedCollections]
        .reverse()
        .map((slug) =>
          allCollections.find((item) => slugify(item.title) === slug),
        )
        .filter((item) => item !== undefined);
  const mine = previewEmpty.library ? [] : myCollections;
  const counts: Record<LibraryTab, number> = {
    watchlist: library.watchlist.size,
    watching: library.watching.size,
    watched: library.watched.size,
    collections: mine.length + saved.length,
  };

  const add = (slug: string, list: TitleAction) => {
    if (!library[list].has(slug)) toggleTitleAction(slug, list);
  };
  const drop = (slug: string, list: TitleAction) => {
    if (library[list].has(slug)) toggleTitleAction(slug, list);
  };
  const actionsFor = (title: Title): MenuAction[] => {
    const slug = slugify(title.name);
    const done = (message: string) => setNotice(`${title.name} ${message}`);
    const markWatched = {
      label: "Mark as Watched",
      run: () => {
        // Adding to Watched clears both queues; if it is already there,
        // only this list needs clearing.
        if (library.watched.has(slug)) drop(slug, titleTab);
        else add(slug, "watched");
        // A series counts as watched only once its episodes do.
        const entry = getSeriesBySlug(slug);
        const progress = progressFor(slug);
        if (entry && progress && progress.watched < progress.total)
          toggleSeries(entry.details);
        done("moved to Watched");
      },
    };
    const remove = {
      label: "Remove",
      run: () => {
        drop(slug, titleTab);
        done("removed");
      },
    };

    if (titleTab === "watchlist")
      return [
        markWatched,
        {
          label: "Move to Currently Watching",
          run: () => {
            drop(slug, "watchlist");
            add(slug, "watching");
            done("moved to Currently Watching");
          },
        },
        remove,
      ];
    if (titleTab === "watching")
      return [
        markWatched,
        {
          label: "Move to Watchlist",
          run: () => {
            drop(slug, "watching");
            add(slug, "watchlist");
            done("moved to Watchlist");
          },
        },
        remove,
      ];
    return [
      {
        label: "Add to Watchlist",
        run: () => {
          const already = library.watchlist.has(slug);
          add(slug, "watchlist");
          done(already ? "is already on your Watchlist" : "added to Watchlist");
        },
      },
      remove,
    ];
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
          className="my-[26px] mb-[22px] flex gap-[clamp(18px,2.4vw,30px)] overflow-x-auto border-b-0 [scrollbar-width:none]"
          aria-label="Library sections"
          ref={sections}
        >
          {tabs.map(([key, label]) => (
            <Link
              className="flex-none whitespace-nowrap border-b-[3px] border-transparent py-2 font-display text-[clamp(26px,3.2vw,40px)] font-black uppercase leading-none tracking-[.01em] text-offscript-muted no-underline transition-colors hover:text-offscript-text [font-stretch:62%] aria-[current=page]:border-offscript-lime aria-[current=page]:text-offscript-text max-md:text-[clamp(24px,7vw,36px)]"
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
                onChange={(event) =>
                  setSorts((current) => ({
                    ...current,
                    [titleTab]: event.target.value as LibrarySort,
                  }))
                }
              >
                {sortOptions[titleTab].map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {tab === "collections" ? (
          mine.length + saved.length ? (
            <CollectionBrowser mine={mine} saved={saved} />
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
              const progress =
                tab === "watching" && title.kind === "Series"
                  ? progressFor(slug)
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
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <strong className="block text-[15px] leading-[1.3]">
                        {title.name}
                      </strong>
                      <span className="mono">
                        {title.year} ·{" "}
                        {title.kind === "Series" ? "TV Show" : "Film"}
                      </span>
                    </div>
                    <div className="-mr-2 flex-none">
                      <TitleMenu
                        name={title.name}
                        actions={actionsFor(title)}
                      />
                    </div>
                  </div>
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
      <Toast message={notice} />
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
          Create a collection (coming soon)
        </button>
      )}
    </div>
  );
}
