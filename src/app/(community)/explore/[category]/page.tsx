import type { Metadata } from "next";
import { Suspense } from "react";
import { DisplayText } from "@/components/shared/DisplayText";
import { titles } from "@/lib/data/titles";
import { titleGenres } from "@/lib/data/genres";
import { slugify } from "@/lib/utils/slug";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { routes } from "@/lib/constants/routes";
import { allCollections } from "@/lib/data/collections";
import { series } from "@/lib/data/series";
import { getDiscoverySignal } from "@/lib/data/discovery-signals";
import { ExploreTitleBrowser } from "@/components/explore/ExploreTitleBrowser";
import { ExploreCategoryNavigation } from "@/components/explore/ExploreCategoryNavigation";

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
      <ExploreCategoryContent
        params={params}
        searchParams={searchParams}
      />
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
  const normalized = category as Category;
  if (normalized === "collections") {
    return (
      <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:px-4">
        <ExploreCategoryNavigation active="collections" />
        <DisplayText as="h1" className="mb-8 text-[clamp(48px,9vw,120px)]">
          Collections
        </DisplayText>
        {allCollections.map((collection) => (
          <Link
            className="flex w-full flex-wrap items-center justify-between gap-5 border-t border-[#333] py-[18px] no-underline"
            href={`/collections/${slugify(collection.title)}`}
            key={collection.title}
          >
            <span>
              <DisplayText as="span" className="text-[clamp(30px,5vw,64px)]">
                {collection.title}
              </DisplayText>
              {collection.description && (
                <span className="mono mt-2 block">{collection.description}</span>
              )}
            </span>
            <span className="mono">
              {collection.editorial ? "OFFSCRIPT Editorial" : `by @${collection.username}`}
              {" · "}{collection.titleSlugs.length} titles
            </span>
          </Link>
        ))}
      </main>
    );
  }
  const filters = Object.fromEntries(
    ([
      "genre",
      "decade",
      "country",
      "language",
      "runtime",
      "status",
      "radar",
      "sort",
    ] as const)
      .map((key) => {
        const value = query[key];
        return [key, Array.isArray(value) ? value[0] : value];
      })
      .filter((entry): entry is [FilterKey, string] => typeof entry[1] === "string"),
  ) as ExploreFilters;
  const categoryTitles = titles.filter((title) =>
    normalized === "movies" ? title.kind === "Film" : title.kind === "Series",
  );
  const filtered = categoryTitles.filter((title) => {
    const slug = slugify(title.name);
    const show = series.find((item) => item.slug === slug);
    const titleGenreList = show?.genres ?? titleGenres[slug] ?? [];
    if (
      filters.genre &&
      !titleGenreList.some(
        (genre) => genre.toLowerCase() === filters.genre?.toLowerCase(),
      )
    ) return false;
    if (
      filters.decade &&
      Math.floor(title.year / 10) * 10 !== Number.parseInt(filters.decade, 10)
    ) return false;
    if (
      filters.country &&
      title.country?.toLowerCase() !== filters.country.toLowerCase()
    ) return false;
    if (
      filters.language &&
      title.language?.toLowerCase() !== filters.language.toLowerCase()
    ) return false;
    if (filters.status && show?.status.toLowerCase() !== filters.status.toLowerCase()) {
      return false;
    }
    if (filters.radar && getDiscoverySignal(slug).awareness > 45) return false;
    if (filters.runtime) {
      const minutes = title.kind === "Series"
        ? Number(show?.runtime.match(/\d+/)?.[0])
        : title.runtime;
      if (!Number.isFinite(minutes)) return false;
      if (filters.runtime === "short" && minutes >= 70) return false;
      if (filters.runtime === "medium" && (minutes < 70 || minutes > 100)) return false;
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
    if (sort === "trending") return rightSignal.trendScore - leftSignal.trendScore;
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
    />
  );
}
