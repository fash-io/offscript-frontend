import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CollectionPreview } from "@/components/explore/EditorialExplorePage";
import { DisplayText } from "@/components/shared/DisplayText";
import { titles } from "@/lib/data/titles";
import { titleGenres } from "@/lib/data/genres";
import { slugify } from "@/lib/utils/slug";
import { notFound, redirect } from "next/navigation";
import { routes } from "@/lib/constants/routes";
import { allCollections } from "@/lib/data/collections";
import { moods } from "@/lib/data/moods";
import { series } from "@/lib/data/series";
import { getDiscoverySignal } from "@/lib/data/discovery-signals";
import { ExploreTitleBrowser } from "@/components/explore/ExploreTitleBrowser";
import { ExploreCategoryNavigation } from "@/components/explore/ExploreCategoryNavigation";
import { PageShell } from "@/components/app/PageShell";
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
  | "mood"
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
        collection.titleSlugs
          .flatMap((slug) => titleGenres[slug] ?? [])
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
        : query.collectionSort) ?? "Featured";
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
          ["maro.k", "sade.s"].includes(collection.username)));
    const filteredCollections = allCollections.filter(matchesCollections);
    const editorial = filteredCollections.filter(
      (collection) => collection.editorial,
    );
    const community = filteredCollections.filter(
      (collection) => !collection.editorial,
    );
    const sortCollections = (items: (typeof allCollections)[number][]) =>
      [...items].sort((left, right) => {
        if (collectionSort === "Newest added")
          return allCollections.indexOf(right) - allCollections.indexOf(left);
        if (collectionSort === "A–Z")
          return left.title.localeCompare(right.title);
        if (collectionSort === "Most titles")
          return right.titleSlugs.length - left.titleSlugs.length;
        return allCollections.indexOf(left) - allCollections.indexOf(right);
      });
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
            className="mt-[6px] -ml-[.03em] text-[clamp(64px,11.5vw,180px)] leading-[.8] max-md:text-[min(64px,16vw)]"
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
            {Object.entries({
              genre,
              mood,
              topic,
              theme,
              created,
              collectionSort,
            })
              .filter(([, value]) => value)
              .map(([key, value]) => (
                <input key={key} name={key} type="hidden" value={value} />
              ))}
            <label className="sr-only" htmlFor="collections-search">
              Search collections
            </label>
            <input
              className="min-w-0 flex-1 border-0 border-b border-[#444] bg-transparent py-1.5 text-sm outline-none focus:border-offscript-lime"
              defaultValue={search}
              key={search}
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

          {[search, genre, mood, topic, theme, created].some(Boolean) && (
            <div className="mt-5 flex flex-wrap gap-2">
              {Object.entries({ q: search, genre, mood, topic, theme, created })
                .filter(([, value]) => value)
                .map(([key, value]) => {
                  const next = new URLSearchParams();
                  Object.entries({
                    q: search,
                    genre,
                    mood,
                    topic,
                    theme,
                    created,
                    collectionSort,
                  })
                    .filter(([other, v]) => v && other !== key)
                    .forEach(([other, v]) => next.set(other, v as string));
                  return (
                    <Link
                      className="mono inline-flex min-h-10 items-center border border-offscript-lime px-3 text-offscript-lime no-underline"
                      href={`/explore/collections?${next}`}
                      key={key}
                      scroll={false}
                    >
                      {value} ×
                    </Link>
                  );
                })}
              <Link
                className="mono inline-flex min-h-10 items-center"
                href="/explore/collections"
                scroll={false}
              >
                Clear all
              </Link>
            </div>
          )}

          <div className="mt-10">
            <p className="mono mb-5 text-offscript-lime">From the community</p>
            {sortCollections(community).length ? (
              <div className="grid grid-cols-2 gap-x-7 gap-y-10 max-md:grid-cols-1">
                {sortCollections(community).map((collection) => (
                  <CollectionPreview
                    collection={collection}
                    key={collection.title}
                    splitLinks
                  />
                ))}
              </div>
            ) : (
              <p className="mono text-offscript-muted">
                No community collections match that.
              </p>
            )}
          </div>
          <div className="mt-20 border-t border-[#333] pt-8">
            <p className="mono mb-5 text-offscript-lime">OFFSCRIPT Editorial</p>
            {sortCollections(editorial).length ? (
              <div className="grid grid-cols-3 gap-x-7 gap-y-10 max-md:grid-cols-1">
                {sortCollections(editorial).map((collection) => (
                  <CollectionPreview
                    collection={collection}
                    key={collection.title}
                    splitLinks
                  />
                ))}
              </div>
            ) : (
              <p className="mono text-offscript-muted">
                No editorial collections match that.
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
        "mood",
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
    const mood = moods.find((item) => item.id === filters.mood);
    if (mood && !mood.genres.some((genre) => titleGenreList.includes(genre)))
      return false;
    if (filters.runtime) {
      const minutes =
        title.kind === "Series"
          ? Number(show?.runtime.match(/\d+/)?.[0])
          : title.runtime;
      if (!Number.isFinite(minutes)) return false;
      // Episodes and films are measured on different scales.
      const [short, long] = title.kind === "Series" ? [35, 55] : [70, 100];
      if (filters.runtime === "short" && minutes >= short) return false;
      if (filters.runtime === "medium" && (minutes < short || minutes > long))
        return false;
      if (filters.runtime === "long" && minutes <= long) return false;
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
