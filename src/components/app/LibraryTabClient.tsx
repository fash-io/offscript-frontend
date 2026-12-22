"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePrototypeState, type TitleAction } from "@/components/providers/PrototypeStateProvider";
import { MembersOnly } from "@/components/app/MembersOnly";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import { allCollections } from "@/lib/data/collections";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

const tabs = [
  ["watchlist", "Watchlist"],
  ["watching", "Currently Watching"],
  ["watched", "Watched"],
  ["collections", "Collections"],
] as const;
type LibraryTab = (typeof tabs)[number][0];
type LibraryFilter = "all" | "movies" | "tv";
type LibrarySort = "added" | "alpha" | "year";

export default function LibraryTabClient({ tab: requestedTab }: { tab: string }) {
  const router = useRouter();
  const { loggedIn, titles: library, savedCollections, toggleTitleAction } = usePrototypeState();
  const [filter, setFilter] = useState<LibraryFilter>("all");
  const [sort, setSort] = useState<LibrarySort>("added");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  if (!loggedIn) return <MembersOnly pageName="Library" />;

  const tab: LibraryTab = tabs.some(([key]) => key === requestedTab)
    ? (requestedTab as LibraryTab)
    : "watchlist";
  const entries = library[tab === "collections" ? "watchlist" : tab];
  const all = [...entries]
    .map((slug) => titles.find((title) => slugify(title.name) === slug))
    .filter((title): title is (typeof titles)[number] => Boolean(title));
  const filtered = all
    .filter((title) =>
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
  const saved = [...allCollections].filter((collection) =>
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
    if (destination === "remove") {
      if (tab !== "collections") toggleTitleAction(slug, tab);
      return;
    }
    if (destination !== tab) {
      if (tab !== "collections") toggleTitleAction(slug, tab);
      toggleTitleAction(slug, destination);
    }
  };

  const emptyCopy: Record<LibraryTab, { title: string; description: string; action: string; href: string }> = {
    watchlist: {
      title: "Nothing saved yet.",
      description: "Your watchlist is where titles wait their turn. Save something from Explore or from any title page.",
      action: "Explore titles",
      href: "/explore",
    },
    watching: {
      title: "Nothing on right now.",
      description: "Start something from your watchlist and track it here. TV shows keep their place by episode.",
      action: "Open Watchlist",
      href: "/library/watchlist",
    },
    watched: {
      title: "No history yet.",
      description: "Titles you finish land here. It’s private and it’s not a review.",
      action: "Open Watchlist",
      href: "/library/watchlist",
    },
    collections: {
      title: "No collections yet.",
      description: "Collections are curated groups of titles, not folders. Save one you like, or make your own.",
      action: "Browse Explore",
      href: "/explore",
    },
  };

  return (
    <main className="min-h-screen">
      <div className="app-library-content">
        <DisplayText as="h1" className="text-[clamp(56px,11vw,140px)]">
          Library<span className="text-offscript-lime">.</span>
        </DisplayText>
        <p className="why mt-1.5">Your personal entertainment space. Private by default.</p>
        <nav className="app-page-tabs" aria-label="Library sections">
          {tabs.map(([key, label]) => (
            <Link aria-current={tab === key ? "page" : undefined} href={`/library/${key}`} key={key}>
              {label} <span className="mono ml-1 text-[12px]">{counts[key]}</span>
            </Link>
          ))}
        </nav>

        {tab !== "collections" && all.length > 0 && (
          <div className="app-library-controls">
            <div className="flex gap-2 overflow-x-auto">
              {([["all", "All"], ["movies", "Movies"], ["tv", "TV Shows"]] as const).map(([key, label]) => (
                <button
                  className={`rounded-[3px] border px-[13px] py-[6px] text-[13px] ${filter === key ? "border-offscript-text bg-offscript-text text-offscript-background" : "border-[#333] text-offscript-muted"}`}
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
              <select className="border border-[#333] bg-offscript-surface p-1.5 text-offscript-text" value={sort} onChange={(event) => setSort(event.target.value as LibrarySort)}>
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
                <Link className="grid gap-2 text-inherit no-underline" href={`/collections/${slugify(collection.title)}`} key={collection.title}>
                  <span className="flex h-[120px] gap-[-10px] overflow-hidden bg-offscript-surface p-3">
                    {collection.titleSlugs.slice(0, 4).map((slug) => {
                      const title = titles.find((item) => slugify(item.name) === slug);
                      return title ? <span className="w-14 shrink-0 border-2 border-offscript-surface" key={slug}><Artwork title={title} /></span> : null;
                    })}
                  </span>
                  <strong>{collection.title}</strong>
                  <span className="mono">{collection.titleSlugs.length} titles · Collection</span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyLibraryState tab={tab} copy={emptyCopy[tab]} />
          )
        ) : filtered.length ? (
          <div className="app-library-grid">
            {filtered.map((title) => {
              const slug = slugify(title.name);
              const isWide = title.shape === "l";
              const target = title.kind === "Series" ? `/series/${slug}` : `/film/${slug}`;
              return (
                <article className="app-library-card" data-wide={isWide} key={slug}>
                  <Link className="app-library-artwork" href={target} aria-label={`Open ${title.name}`}>
                    <Artwork title={title} variant={title.shape} />
                  </Link>
                  <strong className="text-[15px] leading-[1.3]">{title.name}</strong>
                  <span className="mono">{title.year} · {title.kind === "Series" ? "TV Show" : "Film"}</span>
                  {tab === "watching" && (
                    <span className="mt-1 h-[3px] bg-[#333]"><i className="block h-full w-[34%] bg-offscript-lime" /></span>
                  )}
                  <div className="relative mt-1">
                    <button className="text-sm text-offscript-muted underline decoration-[#555] underline-offset-4" type="button" aria-expanded={openMenu === slug} onClick={() => setOpenMenu((current) => current === slug ? null : slug)}>
                      Manage
                    </button>
                    {openMenu === slug && (
                      <div className="app-library-menu" role="menu">
                        <Link className="px-3 py-2.5 text-sm text-offscript-muted no-underline hover:bg-[#333]" href={target} role="menuitem" onClick={() => setOpenMenu(null)}>Open title</Link>
                        {tab === "watchlist" && <button type="button" role="menuitem" onClick={() => moveTitle(slug, "watching")}>Mark as Currently Watching</button>}
                        {tab === "watching" && <button type="button" role="menuitem" onClick={() => moveTitle(slug, "watched")}>Mark as Watched</button>}
                        {tab === "watched" && <button type="button" role="menuitem" onClick={() => moveTitle(slug, "watching")}>Move to Currently Watching</button>}
                        {tab !== "watchlist" && <button type="button" role="menuitem" onClick={() => moveTitle(slug, "watchlist")}>Move to Watchlist</button>}
                        {tab === "watchlist" && <button type="button" role="menuitem" onClick={() => moveTitle(slug, "watched")}>Mark as Watched</button>}
                        <button type="button" role="menuitem" onClick={() => moveTitle(slug, "remove")}>Remove</button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : all.length > 0 ? (
          <div className="app-empty-state">
            <p className="mono text-offscript-lime">No results</p>
            <h2 className="font-display font-black uppercase">Nothing matches that filter.</h2>
            <button className="rounded-[3px] border border-[#f4f0e8] px-4 py-[7px] text-[13px]" type="button" onClick={() => setFilter("all")}>Show everything</button>
          </div>
        ) : (
          <EmptyLibraryState tab={tab} copy={emptyCopy[tab]} onOpenWatchlist={() => router.push("/library/watchlist")} />
        )}
      </div>
    </main>
  );
}

function EmptyLibraryState({
  tab,
  copy,
  onOpenWatchlist,
}: {
  tab: LibraryTab;
  copy: { title: string; description: string; action: string; href: string };
  onOpenWatchlist?: () => void;
}) {
  return (
    <div className="app-empty-state">
      <p className="mono text-offscript-lime">{tab === "collections" ? "Collections" : tabs.find(([key]) => key === tab)?.[1]}</p>
      <h2 className="font-display font-black uppercase">{copy.title}</h2>
      <p>{copy.description}</p>
      <Link className="inline-block rounded-[3px] border border-[#f4f0e8] px-4 py-[7px] text-[13px] no-underline" href={copy.href} onClick={onOpenWatchlist}>
        {copy.action}
      </Link>
      {tab === "collections" && <button className="ml-3 text-sm text-offscript-muted underline underline-offset-4" type="button">Create a collection</button>}
    </div>
  );
}
