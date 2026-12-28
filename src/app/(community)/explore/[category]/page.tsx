import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DisplayText } from "@/components/shared/DisplayText";
import { titles } from "@/lib/data/titles";
import { titleGenres } from "@/lib/data/genres";
import { slugify } from "@/lib/utils/slug";
import { notFound, redirect } from "next/navigation";
import { routes } from "@/lib/constants/routes";
import { allCollections } from "@/lib/data/collections";
import { series } from "@/lib/data/series";
import { getDiscoverySignal } from "@/lib/data/discovery-signals";
import { ExploreTitleBrowser } from "@/components/explore/ExploreTitleBrowser";
import { ExploreCategoryNavigation } from "@/components/explore/ExploreCategoryNavigation";
import { PageShell } from "@/components/app/PageShell";
import { Artwork } from "@/components/media/Artwork";
import { BackToTopButton } from "@/components/explore/BackToTopButton";
import { CollectionsExploreControls } from "@/components/explore/CollectionsExploreControls";

const categories = ["movies", "shows", "collections"] as const;
type Category = (typeof categories)[number];
type FilterKey =
  | "genre"
  | "decade"
  | "country"
  | "language"
  | "runtime"
  | "status"
  | "radar"
  | "rating"
  | "popularity"
  | "sort";
type ExploreFilters = Partial<Record<FilterKey, string>>;

export function generateStaticParams() {
  return categories.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: PageProps<"/explore/[category]">): Promise<Metadata> {
  const { category } = await params;
  const label =
    category === "shows"
      ? "TV Shows"
      : category.length
        ? category[0].toUpperCase() + category.slice(1)
        : "Explore";
  return { title: `${label} — OFFSCRIPT.` };
}

export default function ExploreCategoryPage({
  params,
  searchParams,
}: PageProps<"/explore/[category]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <ExploreCategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ExploreCategoryContent({
  params,
  searchParams,
}: {
  params: PageProps<"/explore/[category]">["params"];
  searchParams: PageProps<"/explore/[category]">["searchParams"];
}) {
  const { category } = await params;
  if (category === "all") redirect(routes.discovery);
  if (!categories.includes(category as Category)) notFound();
  const query = await searchParams;
  const searchValue = query.q;
  const search =
    (Array.isArray(searchValue) ? searchValue[0] : searchValue)?.trim() ?? "";
  const normalized = category as Category;

  const titleForSlug = (slug: string) =>
    titles.find((title) => slugify(title.name) === slug);

  if (normalized === "collections") {
    const dimension = (collection: (typeof allCollections)[number]) =>
      [
        collection.title,
        collection.description ?? "",
        collection.titleSlugs
          .map((slug) => titleForSlug(slug)?.name ?? slug)
          .join(" "),
      ]
        .join(" ")
        .toLowerCase();
    const matchesDimension = (
      collection: (typeof allCollections)[number],
      key: "genre" | "mood" | "topic" | "theme",
      value: string | undefined,
    ) => {
      if (!value || value === "All") return true;
      const text = dimension(collection);
      const aliases: Record<string, string[]> = {
        horror: ["horror", "nosferatu", "carnival", "horror"],
        comedy: ["comedy", "silent", "laugh"],
        thriller: ["thriller", "mystery", "detour", "whodunnit"],
        drama: ["drama", "slow", "feelings"],
        "sci-fi": ["science", "sci-fi", "metropolis"],
        "mind-bending": ["mess", "head", "psychological", "mind"],
        comforting: ["comfort", "feel-good", "sitcom"],
        noir: ["noir", "detour", "d-o-a"],
        endings: ["ending", "end"],
        silence: ["silent", "silence", "quiet"],
      };
      return (aliases[value.toLowerCase()] ?? [value.toLowerCase()]).some(
        (term) => text.includes(term),
      );
    };
    const genre = Array.isArray(query.genre) ? query.genre[0] : query.genre;
    const mood = Array.isArray(query.mood) ? query.mood[0] : query.mood;
    const topic = Array.isArray(query.topic) ? query.topic[0] : query.topic;
    const theme = Array.isArray(query.theme) ? query.theme[0] : query.theme;
    const created = Array.isArray(query.created)
      ? query.created[0]
      : query.created;
    const collectionSort =
      (Array.isArray(query.collectionSort)
        ? query.collectionSort[0]
        : query.collectionSort) ?? "Trending";
    const matchesSearch = (collection: (typeof allCollections)[number]) => {
      if (!search) return true;
      const haystack = [
        collection.title,
        collection.username,
        collection.description ?? "",
        ...collection.titleSlugs.map(
          (slug) => titleForSlug(slug)?.name ?? slug,
        ),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(search.toLowerCase());
    };
    const matchesCollections = (collection: (typeof allCollections)[number]) =>
      matchesSearch(collection) &&
      matchesDimension(collection, "genre", genre) &&
      matchesDimension(collection, "mood", mood) &&
      matchesDimension(collection, "topic", topic) &&
      matchesDimension(collection, "theme", theme) &&
      (!created ||
        created === "Everyone" ||
        (created === "People you follow" &&
          ["maro.k", "tola_3am", "sade.s"].includes(collection.username)));
    const filteredCollections = allCollections.filter(matchesCollections);
    const editorial = filteredCollections.filter(
      (collection) => collection.editorial,
    );
    const community = filteredCollections.filter(
      (collection) => !collection.editorial,
    );
    const sortCollections = (items: (typeof allCollections)[number][]) =>
      [...items].sort((left, right) => {
        if (collectionSort === "Recently created")
          return allCollections.indexOf(right) - allCollections.indexOf(left);
        if (collectionSort === "Most saved")
          return right.titleSlugs.length - left.titleSlugs.length;
        if (collectionSort === "Popular")
          return allCollections.indexOf(left) - allCollections.indexOf(right);
        return allCollections.indexOf(left) - allCollections.indexOf(right);
      });
    const browseParam = (key: string, value: string) => {
      const params = new URLSearchParams();
      if (search) params.set("q", search);
      if (genre) params.set("genre", genre);
      if (mood) params.set("mood", mood);
      if (topic) params.set("topic", topic);
      if (theme) params.set("theme", theme);
      if (created) params.set("created", created);
      if (collectionSort !== "Trending")
        params.set("collectionSort", collectionSort);
      if (params.get(key) === value) params.delete(key);
      else params.set(key, value);
      const valueString = params.toString();
      return `/explore/collections${valueString ? `?${valueString}` : ""}`;
    };
    const dimensionOptions = {
      genre: ["All", "Horror", "Comedy", "Thriller", "Drama", "Sci-Fi"],
      mood: ["All", "Mind-bending", "Comforting", "Dark", "Funny"],
      topic: ["All", "Noir", "Endings", "Silence"],
      theme: ["All", "Identity", "Obsession", "Slow cinema"],
    } as const;
    return (
      <PageShell>
        <section>
          <DisplayText
            as="h1"
            className="mt-[6px] -ml-[.03em] text-[clamp(64px,11.5vw,180px)] leading-[.8] max-md:text-[64px]"
          >
            Collections
            <b className="text-offscript-lime">.</b>
          </DisplayText>
        </section>
        <ExploreCategoryNavigation active="collections" previewLinks />
        <section className="pb-[clamp(48px,8vw,96px)]">
          <CollectionsExploreControls
            search={search}
            genre={genre}
            mood={mood}
            topic={topic}
            theme={theme}
            created={created}
            sort={collectionSort}
            resultCount={filteredCollections.length}
            dimensionOptions={dimensionOptions}
          />

          <form
            action="/explore/collections"
            className="flex max-w-[620px] items-center gap-2"
          >
            <label className="sr-only" htmlFor="collections-search">
              Search collections
            </label>
            <input
              className="min-w-0 flex-1 border-0 border-b border-[#444] bg-transparent py-1.5 text-sm outline-none focus:border-offscript-lime"
              defaultValue={search}
              id="collections-search"
              name="q"
              placeholder="Search by collection, curator or title"
              type="search"
            />
            <button
              className="text-xs text-offscript-muted underline underline-offset-4"
              type="submit"
            >
              Search
            </button>
          </form>

          <div className="mt-12">
            <p className="mono mb-5 text-offscript-lime">From our curators</p>
            {sortCollections(editorial).length ? (
              <div className="grid grid-cols-3 gap-x-7 gap-y-10 max-md:grid-cols-1">
                {sortCollections(editorial).map((collection) => (
                  <Link
                    className="group grid gap-3 text-inherit no-underline"
                    href={`/collections/${slugify(collection.title)}`}
                    key={collection.title}
                  >
                    <span className="relative block h-[220px] overflow-hidden bg-[hsl(35_40%_14%)]">
                      {collection.titleSlugs.slice(0, 3).map((slug, index) => {
                        const title = titleForSlug(slug);
                        if (!title) return null;
                        const position = [
                          "left-[8%] top-[12%] z-[3] -rotate-[3deg]",
                          "left-[34%] top-[6%] z-[2] rotate-[2deg]",
                          "left-[58%] top-[16%] z-[1] -rotate-[1deg]",
                        ][index];
                        return (
                          <span
                            className={`absolute block w-[34%] ${position}`}
                            key={slug}
                          >
                            <Artwork title={title} variant="p" />
                          </span>
                        );
                      })}
                    </span>
                    <DisplayText
                      as="b"
                      className="text-[clamp(30px,4vw,58px)] leading-[.86]"
                    >
                      {collection.title}
                    </DisplayText>
                    <span className="mono text-offscript-muted">
                      OFFSCRIPT collection · {collection.titleSlugs.length}{" "}
                      titles
                    </span>
                    <span className="max-w-[42ch] text-sm italic text-offscript-muted">
                      {collection.description}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mono text-offscript-muted">
                No editorial collections match that search.
              </p>
            )}
          </div>

          <div className="mt-16">
            <p className="mono mb-5 text-offscript-lime">From the community</p>
            {sortCollections(community).length ? (
              <div className="grid grid-cols-3 gap-x-7 gap-y-10 max-md:grid-cols-1">
                {sortCollections(community).map((collection) => (
                  <Link
                    className="grid gap-3 border-t border-[#333] pt-4 text-inherit no-underline"
                    href={`/collections/${slugify(collection.title)}`}
                    key={collection.title}
                  >
                    <div className="flex h-[150px] overflow-hidden bg-offscript-surface p-3">
                      {collection.titleSlugs.slice(0, 4).map((slug, index) => {
                        const title = titleForSlug(slug);
                        return title ? (
                          <span
                            className={`block w-[72px] shrink-0 ${index ? "-ml-[18px]" : ""}`}
                            key={slug}
                          >
                            <Artwork title={title} variant="p" />
                          </span>
                        ) : null;
                      })}
                    </div>
                    <b className="text-[22px]">{collection.title}</b>
                    <span className="mono text-offscript-muted">
                      @{collection.username} · {collection.titleSlugs.length}{" "}
                      titles
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mono text-offscript-muted">
                {search
                  ? "No community collections match that search."
                  : "No community collections yet."}
              </p>
            )}
          </div>
        </section>
        <BackToTopButton />
      </PageShell>
    );
  }
  const filters = Object.fromEntries(
    (
      [
        "genre",
        "decade",
        "country",
        "language",
        "runtime",
        "status",
        "radar",
        "rating",
        "popularity",
        "sort",
      ] as const
    )
      .map((key) => {
        const value = query[key];
        return [key, Array.isArray(value) ? value[0] : value];
      })
      .filter(
        (entry): entry is [FilterKey, string] => typeof entry[1] === "string",
      ),
  ) as ExploreFilters;
  const categoryTitles = titles.filter((title) =>
    normalized === "movies" ? title.kind === "Film" : title.kind === "Series",
  );
  const filtered = categoryTitles.filter((title) => {
    if (
      search &&
      ![title.name, title.director, title.synopsis, title.wikiTitle]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
      return false;
    const slug = slugify(title.name);
    const signal = getDiscoverySignal(slug);
    const sampleRating = 75 + (signal.awareness % 20);
    if (filters.rating && sampleRating < Number(filters.rating)) return false;
    if (filters.popularity === "high" && signal.awareness < 70) return false;
    if (filters.popularity === "rising" && signal.growth < 100) return false;
    const show = series.find((item) => item.slug === slug);
    const titleGenreList = show?.genres ?? titleGenres[slug] ?? [];
    if (
      filters.genre &&
      !titleGenreList.some(
        (genre) => genre.toLowerCase() === filters.genre?.toLowerCase(),
      )
    )
      return false;
    if (
      filters.decade &&
      Math.floor(title.year / 10) * 10 !== Number.parseInt(filters.decade, 10)
    )
      return false;
    if (
      filters.country &&
      title.country?.toLowerCase() !== filters.country.toLowerCase()
    )
      return false;
    if (
      filters.language &&
      title.language?.toLowerCase() !== filters.language.toLowerCase()
    )
      return false;
    if (
      filters.status &&
      show?.status.toLowerCase() !== filters.status.toLowerCase()
    ) {
      return false;
    }
    if (filters.radar && getDiscoverySignal(slug).awareness > 45) return false;
    if (filters.runtime) {
      const minutes =
        title.kind === "Series"
          ? Number(show?.runtime.match(/\d+/)?.[0])
          : title.runtime;
      if (!Number.isFinite(minutes)) return false;
      if (filters.runtime === "short" && minutes >= 70) return false;
      if (filters.runtime === "medium" && (minutes < 70 || minutes > 100))
        return false;
      if (filters.runtime === "long" && minutes <= 100) return false;
    }
    return true;
  });
  const sort = filters.sort ?? "recommended";
  const sorted = filtered.slice().sort((left, right) => {
    const leftSignal = getDiscoverySignal(slugify(left.name));
    const rightSignal = getDiscoverySignal(slugify(right.name));
    if (sort === "popular") return rightSignal.awareness - leftSignal.awareness;
    if (sort === "discussed") return rightSignal.talking - leftSignal.talking;
    if (sort === "recent") return right.year - left.year;
    if (sort === "rated") {
      const leftRating = 75 + (leftSignal.awareness % 20);
      const rightRating = 75 + (rightSignal.awareness % 20);
      return rightRating - leftRating;
    }
    if (sort === "trending")
      return rightSignal.trendScore - leftSignal.trendScore;
    if (sort === "radar") return rightSignal.radarScore - leftSignal.radarScore;
    return 0;
  });

  return (
    <ExploreTitleBrowser
      category={normalized}
      titles={sorted}
      allTitles={categoryTitles}
      filters={filters}
      sort={sort}
      search={search}
    />
  );
}
