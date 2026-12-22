"use client";

import Link from "next/link";
import { useState } from "react";
import { ConversationFeed } from "@/components/community/ConversationFeed";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { LeadText } from "@/components/shared/LeadText";
import { ExploreBrowseBy } from "@/components/explore/ExploreBrowseBy";
import { allCollections } from "@/lib/data/collections";
import {
  communityPeople,
  filmCollections,
  socialConversations,
} from "@/lib/data/community";
import { editorialCollections, editorialFeatures } from "@/lib/data/editorial";
import { titleGenres, type Genre } from "@/lib/data/genres";
import {
  getDiscoverySignal,
  topTalkingCount,
  trendingTitles,
} from "@/lib/data/discovery-signals";
import { industryPeople } from "@/lib/data/people";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { routes } from "@/lib/constants/routes";
import {
  ExploreCategoryNavigation,
  type ExploreCategoryId,
} from "@/components/explore/ExploreCategoryNavigation";

const radarSlugs = ["nanook-of-the-north", "d-o-a", "faust"];
const radarReasons = [
  "A year with a family in the Arctic that still feels startlingly alive.",
  "A poisoned man has one day to find out why.",
  "A grand, strange bargain that few people think to start with.",
];
const moods = [
  {
    id: "thrill",
    label: "THRILL ME.",
    copy: "Thrillers, mystery, crime",
    genres: ["Thriller", "Mystery", "Crime"],
    cols: 3,
    rows: 2,
    hue: 10,
  },
  {
    id: "feel",
    label: "MAKE ME FEEL.",
    copy: "Romance, drama, coming-of-age",
    genres: ["Romance", "Drama"],
    cols: 3,
    rows: 1,
    hue: 340,
  },
  {
    id: "elsewhere",
    label: "TAKE ME ELSEWHERE.",
    copy: "Sci-fi, fantasy, adventure",
    genres: ["Science Fiction", "Fantasy", "Adventure"],
    cols: 2,
    rows: 1,
    hue: 200,
  },
  {
    id: "fun",
    label: "LET ME HAVE FUN.",
    copy: "Comedy and feel-good",
    genres: ["Comedy"],
    cols: 2,
    rows: 2,
    hue: 48,
  },
  {
    id: "guess",
    label: "KEEP ME GUESSING.",
    copy: "Mystery and psychological thrillers",
    genres: ["Mystery"],
    cols: 2,
    rows: 1,
    hue: 280,
  },
  {
    id: "real",
    label: "GIVE ME SOMETHING REAL.",
    copy: "Documentary and the real world",
    genres: ["Documentary"],
    cols: 3,
    rows: 1,
    hue: 150,
  },
] as const;

function getTitle(slug: string) {
  return titles.find((title) => slugify(title.name) === slug);
}

function getMoodTitles(genres: readonly Genre[]) {
  return titles
    .filter((title) =>
      genres.some((genre) => titleGenres[slugify(title.name)]?.includes(genre)),
    )
    .slice(0, 2);
}

function CollectionPreview({
  collection,
}: {
  collection: (typeof allCollections)[number];
}) {
  return (
    <Link
      className="grid gap-3.5 border-t border-[#333] pt-4 text-left no-underline"
      href={`/collections/${slugify(collection.title)}`}
    >
      <span className="relative block h-[200px] overflow-hidden bg-[hsl(35_40%_14%)]">
        {collection.titleSlugs.slice(0, 3).map((slug, index) => {
          const title = getTitle(slug);
          if (!title) return null;
          const position = [
            "left-[8%] top-[12%] z-[3] -rotate-[3deg]",
            "left-[34%] top-[6%] z-[2] rotate-[2deg]",
            "left-[58%] top-[16%] z-[1] -rotate-[1deg]",
          ][index];
          return (
            <span className={`absolute block w-[34%] ${position}`} key={slug}>
              <Artwork title={title} variant="p" />
            </span>
          );
        })}
      </span>
      <DisplayText
        as="span"
        className="text-[clamp(30px,5vw,64px)] leading-[.84]"
      >
        {collection.title}
      </DisplayText>
      <span className="mono">
        {collection.editorial ? "OFFSCRIPT collection" : "Community collection"}
        {" · "}
        {collection.titleSlugs.length} titles
        {collection.editorial ? "" : ` · @${collection.username}`}
      </span>
    </Link>
  );
}

export function EditorialExplorePage() {
  const [featureIndex, setFeatureIndex] = useState(0);
  const [activeCategory, setActiveCategory] =
    useState<ExploreCategoryId>("all");
  const feature = editorialFeatures[featureIndex];
  const spotlightTitles = feature.titleSlugs
    .slice(0, 3)
    .map(getTitle)
    .filter((title) => title !== undefined);

  return (
    <main className="min-h-screen pb-[120px]">
      <section className="px-page-gutter pb-[clamp(16px,2.5vw,28px)] pt-[clamp(28px,8vw,70px)]">
        <DisplayText
          as="h1"
          className="mt-[6px] -ml-[.03em] text-[clamp(64px,11.5vw,180px)] leading-[.8] max-md:text-[64px]"
        >
          {activeCategory === "all"
            ? "EXPLORE"
            : activeCategory === "shows"
              ? "TV SHOWS"
              : activeCategory.toUpperCase()}
          <b className="text-offscript-lime">.</b>
        </DisplayText>
        {activeCategory === "all" && (
          <>
            <LeadText className="mt-4 mb-3 max-w-[34ch] !text-[clamp(18px,2.2vw,26px)] italic">
              Find something worth watching. Find something worth talking about.
            </LeadText>
            <Link
              className="inline-flex items-center gap-2.5 border-b border-[#555] pb-1.5 text-[14px] text-offscript-muted no-underline hover:border-offscript-lime hover:text-offscript-text"
              href={routes.search}
            >
              <span className="mono">Know what you want? Search</span>
              <span className="text-offscript-lime">↗</span>
            </Link>
          </>
        )}
      </section>

      <ExploreCategoryNavigation
        active={activeCategory}
        onSelect={setActiveCategory}
      />

      {activeCategory === "all" ? (
        <>
          <section className="relative grid grid-cols-12 items-end gap-x-6 px-page-gutter pb-[clamp(48px,7vw,100px)] pt-[clamp(20px,3vw,36px)] max-md:block">
            <div className="relative col-[1/8] row-start-1 min-h-[clamp(320px,46vw,620px)] max-md:min-h-[72vw]">
              {spotlightTitles.map((title, index) => {
                const position =
                  index === 0
                    ? "left-[10%] top-0 w-[34%]"
                    : index === 1
                      ? "left-[40%] bottom-0 w-[44%]"
                      : "left-0 bottom-[8%] w-[17%]";
                return (
                  <div
                    className={`absolute ${position} ${
                      index === 2
                        ? "max-[820px]:hidden"
                        : index === 0
                          ? "max-[820px]:left-[10%] max-md:top-0 max-md:w-[34%]"
                          : "max-[820px]:left-[40%] max-md:bottom-0 max-md:w-[44%]"
                    }`}
                    key={`${feature.slug}-${title.name}`}
                  >
                    <DiscoveryTitleTile
                      title={title}
                      width="100%"
                      variant={index === 1 && title.shape === "l" ? "l" : "p"}
                      hideLabel
                    />
                  </div>
                );
              })}
            </div>
            <div className="col-[6/-1] row-start-1 z-[2] pb-4 max-md:col-auto max-md:-mt-[9vw]">
              <p
                className={`mono ${
                  feature.username
                    ? "text-offscript-text"
                    : "text-offscript-lime"
                }`}
              >
                {feature.category}
              </p>
              <DisplayText
                as="h2"
                className="my-[10px] mb-4 text-[clamp(40px,7.4vw,112px)] leading-[.84] [text-shadow:0_4px_40px_rgba(10,10,10,.65)]"
              >
                {feature.title}
              </DisplayText>
              <LeadText className="max-w-[36ch]">{feature.intro}</LeadText>
              <p className="mono mt-3">
                {feature.username
                  ? `Selected by @${feature.username} · Not OFFSCRIPT-authored`
                  : "By the OFFSCRIPT editorial team"}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-[18px]">
                <Link
                  className="inline-flex rounded-[3px] bg-offscript-lime px-4 py-2 text-sm font-semibold text-[#171717] no-underline"
                  href={`/features/${feature.slug}`}
                >
                  Explore Feature
                </Link>
                <div
                  className="flex items-center gap-1.5"
                  role="group"
                  aria-label="Featured stories"
                >
                  <button
                    aria-label="Previous feature"
                    className="h-9 min-w-9 border border-[#444] font-mono text-sm text-offscript-muted hover:text-offscript-text"
                    type="button"
                    onClick={() =>
                      setFeatureIndex(
                        (current) =>
                          (current - 1 + editorialFeatures.length) %
                          editorialFeatures.length,
                      )
                    }
                  >
                    ←
                  </button>
                  {editorialFeatures.map((item, index) => (
                    <button
                      aria-label={`Feature ${index + 1}: ${item.title}`}
                      aria-pressed={featureIndex === index}
                      className={`h-9 min-w-9 border font-mono text-[13px] ${
                        featureIndex === index
                          ? "border-offscript-lime bg-offscript-lime text-[#171717]"
                          : "border-[#444] text-offscript-muted hover:text-offscript-text"
                      }`}
                      key={item.slug}
                      type="button"
                      onClick={() => setFeatureIndex(index)}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <button
                    aria-label="Next feature"
                    className="h-9 min-w-9 border border-[#444] font-mono text-sm text-offscript-muted hover:text-offscript-text"
                    type="button"
                    onClick={() =>
                      setFeatureIndex(
                        (current) => (current + 1) % editorialFeatures.length,
                      )
                    }
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">Trending right now</p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                What is everyone talking about?
              </DisplayText>
            </div>
            <div className="grid grid-cols-[5fr_7fr] gap-8 max-lg:grid-cols-1">
              {trendingTitles[0] && (
                <div>
                  <DiscoveryTitleTile
                    title={trendingTitles[0].title}
                    width="100%"
                    variant="p"
                    hideLabel
                  />
                  <p className="mono mt-3 text-offscript-lime">
                    {trendingTitles[0].awareness <= 30 &&
                    trendingTitles[0].growth >= 200
                      ? "Unexpectedly Popular"
                      : trendingTitles[0].talking === topTalkingCount
                        ? "Most Discussed"
                        : "Picking Up Momentum"}
                  </p>
                  <DisplayText
                    as="h3"
                    className="mt-2 text-[clamp(34px,5vw,72px)]"
                  >
                    {trendingTitles[0].title.name}
                  </DisplayText>
                  <p className="mono mt-2">
                    {trendingTitles[0].title.kind} ·{" "}
                    {trendingTitles[0].title.year} · {trendingTitles[0].talking}{" "}
                    people talking
                  </p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-x-5 gap-y-7">
                {trendingTitles.slice(1, 5).map((entry) => (
                  <div key={entry.title.name}>
                    <DiscoveryTitleTile
                      title={entry.title}
                      width="100%"
                      hideLabel
                    />
                    <p className="mono mt-2 text-offscript-lime">
                      {entry.awareness <= 30 && entry.growth >= 200
                        ? "Unexpectedly Popular"
                        : entry.talking === topTalkingCount
                          ? "Most Discussed"
                          : "Picking Up Momentum"}
                    </p>
                    <strong className="mt-1 block font-sans font-semibold">
                      {entry.title.name}
                    </strong>
                    <p className="mono mt-1">
                      {entry.title.kind} · {entry.talking} people talking
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <p className="mono mt-9 text-offscript-lime">
              Most replies this week
            </p>
            <ConversationFeed />
          </section>

          <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">Find your next watch</p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                What are you in the mood for?
              </DisplayText>
            </div>
            <div className="grid grid-cols-6 auto-rows-[minmax(150px,17vw)] gap-[10px] max-md:grid-cols-2 max-md:auto-rows-[minmax(130px,38vw)]">
              {moods.map((mood) => {
                return (
                  <Link
                    className="relative flex min-h-[140px] flex-col justify-end overflow-hidden p-4 text-left no-underline max-md:!col-span-1 max-md:!row-span-1"
                    style={{
                      gridColumn: `span ${mood.cols}`,
                      gridRow: `span ${mood.rows}`,
                      backgroundColor: `hsl(${mood.hue} 45% 16%)`,
                    }}
                    href={`/explore/movies?genre=${encodeURIComponent(mood.genres[0])}`}
                    key={mood.id}
                  >
                    <span
                      className="pointer-events-none absolute inset-0"
                      aria-hidden="true"
                    >
                      {getMoodTitles(mood.genres).map((title, index) => (
                        <span
                          className={`absolute top-[-8%] z-0 block w-[30%] ${
                            index === 0
                              ? "right-[6%] rotate-[4deg]"
                              : "right-[38%] top-[10%] rotate-[-3deg] opacity-90"
                          }`}
                          key={title.name}
                        >
                          <Artwork title={title} variant="p" />
                        </span>
                      ))}
                    </span>
                    <span
                      className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[rgba(15,15,15,.88)] via-[rgba(15,15,15,.2)] to-transparent"
                      aria-hidden="true"
                    />
                    <span className="relative z-[2] font-display text-[clamp(24px,3.2vw,46px)] font-black leading-[.9] [font-stretch:62%]">
                      {mood.label}
                    </span>
                    <span className="relative z-[2] mono">{mood.copy}</span>
                  </Link>
                );
              })}
            </div>
            <ExploreBrowseBy />
          </section>

          <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">
                Conversations worth having
              </p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                Say it in a sentence.
              </DisplayText>
              <LeadText className="max-w-[46ch]">
                Share a reaction without writing a review. Watching something
                never posts anything on its own.
              </LeadText>
            </div>
            <ConversationFeed />
            <Link
              className="mono mt-6 inline-block border-b-2 border-offscript-lime no-underline"
              href={routes.conversations}
            >
              See all
            </Link>
          </section>

          <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">
                Collections worth exploring
              </p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                Taste, arranged.
              </DisplayText>
            </div>
            <p className="mono mb-3 text-offscript-lime">OFFSCRIPT Editorial</p>
            <div className="grid grid-cols-3 gap-x-7 gap-y-9 max-md:grid-cols-1">
              {editorialCollections.slice(0, 2).map((collection) => (
                <CollectionPreview
                  collection={collection}
                  key={collection.title}
                />
              ))}
            </div>
            <p className="mono mb-3 mt-10 text-offscript-lime">
              From the community
            </p>
            <div className="grid grid-cols-3 gap-x-7 gap-y-9 max-md:grid-cols-1">
              {filmCollections.map((collection) => (
                <CollectionPreview
                  collection={collection}
                  key={collection.title}
                />
              ))}
            </div>
          </section>

          <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">People worth knowing</p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                The people behind the stories, and the ones who get it.
              </DisplayText>
            </div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <p className="mono text-offscript-lime">
                The people behind the stories
              </p>
              <Link
                className="mono border-b border-[#555] pb-1 no-underline hover:border-offscript-lime"
                href={routes.people}
              >
                See all people ↗
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-[22px]">
              {industryPeople.slice(0, 6).map((person) => {
                const credits = person.titleSlugs
                  .map((slug) => getTitle(slug))
                  .filter((title) => title !== undefined);
                return (
                  <Link
                    className="flex items-center gap-3.5 no-underline"
                    href={`/people/${slugify(person.name)}`}
                    key={person.name}
                  >
                    <Avatar
                      hue={(person.name.length * 37) % 360}
                      size="small"
                    />
                    <span>
                      <strong>{person.name}</strong>
                      <span className="mono block">
                        {person.roles.join(" / ")} · {person.count} in catalogue
                      </span>
                      <span className="mono block">
                        {credits
                          .slice(0, 2)
                          .map((title) => title.name)
                          .join(", ")}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
            <p className="mono mt-9 text-offscript-lime">
              People who get it · OFFSCRIPT members
            </p>
            <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6">
              {communityPeople.slice(0, 3).map((person) => {
                const recommendations = person.recommends
                  .slice(0, 3)
                  .map(getTitle)
                  .filter((title) => title !== undefined);
                const activity = socialConversations.find(
                  (conversation) => conversation.username === person.username,
                );
                const collectionCount = filmCollections.filter(
                  (collection) => collection.username === person.username,
                ).length;
                return (
                  <Link
                    className="border-t border-[#333] pt-4 no-underline"
                    href={`/members/${person.username}`}
                    key={person.username}
                  >
                    <span className="flex items-center gap-3">
                      <Avatar hue={person.hue} size="small" />
                      <span>
                        <strong>@{person.username}</strong>
                        <span className="mono block">{person.name}</span>
                      </span>
                    </span>
                    <p className="mono mt-3">{person.bio}</p>
                    <div className="mt-3 flex items-start gap-2.5">
                      {recommendations.map((title) => (
                        <span className="block w-12" key={title.name}>
                          <Artwork title={title} variant="p" />
                        </span>
                      ))}
                    </div>
                    <p className="mono mt-3">
                      {collectionCount
                        ? `${collectionCount} public collection${collectionCount > 1 ? "s" : ""} · `
                        : ""}
                      {activity
                        ? `Active in “${activity.headline}”`
                        : "Selected for public activity"}
                    </p>
                    <p className="mono mt-2">{person.genres.join(" · ")}</p>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">Under the Radar</p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                Not everything good gets the attention.
              </DisplayText>
            </div>
            <div className="mb-6 flex justify-end">
              <Link
                className="mono border-b border-[#555] pb-1 no-underline hover:border-offscript-lime"
                href="/explore/movies"
              >
                Browse films ↗
              </Link>
            </div>
            <div className="grid grid-cols-[6fr_5fr] gap-8 max-lg:grid-cols-1">
              {radarSlugs[0] &&
                (() => {
                  const title = getTitle(radarSlugs[0]);
                  return title ? (
                    <div>
                      <DiscoveryTitleTile
                        title={title}
                        width="100%"
                        variant="p"
                        muted
                        key={title.name}
                      />
                      <p className="mono mt-3 text-offscript-lime">
                        OFFSCRIPT discovery
                      </p>
                      <DisplayText
                        as="h3"
                        className="my-2 text-[clamp(30px,4.6vw,64px)]"
                      >
                        {title.name}
                      </DisplayText>
                      <LeadText>{radarReasons[0]}</LeadText>
                      <p className="mono mt-3">
                        {getDiscoverySignal(radarSlugs[0]).talking} people
                        talking · awareness{" "}
                        {getDiscoverySignal(radarSlugs[0]).awareness}/100 ·
                        sample signals
                      </p>
                    </div>
                  ) : null;
                })()}
              <div className="grid content-start gap-7">
                {radarSlugs.slice(1).map((slug, index) => {
                  const title = getTitle(slug);
                  return title ? (
                    <div
                      className="grid grid-cols-[100px_1fr] items-start gap-x-4 gap-y-1"
                      key={slug}
                    >
                      <DiscoveryTitleTile
                        title={title}
                        width="100%"
                        variant="p"
                        muted
                        hideLabel
                      />
                      <div>
                        <strong className="font-sans font-semibold">
                          {title.name}
                        </strong>
                        <p className="mono mt-1 text-offscript-lime">
                          OFFSCRIPT discovery
                        </p>
                        <p className="mono mt-1">{radarReasons[index + 1]}</p>
                        <p className="mono mt-1">
                          {getDiscoverySignal(slug).talking} talking vs
                          awareness {getDiscoverySignal(slug).awareness}/100
                        </p>
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
            <p className="mono mt-5">
              Under the Radar means discovery potential, not endorsement. Low
              visibility isn’t a quality score.
            </p>
          </section>
        </>
      ) : (
        <ExploreQuickBrowse category={activeCategory} />
      )}
    </main>
  );
}

type QuickBrowseCategory = Exclude<ExploreCategoryId, "all">;

const quickBrowseNames: Record<QuickBrowseCategory, string> = {
  movies: "Movies",
  shows: "TV Shows",
  conversations: "Conversations",
  collections: "Collections",
  people: "People",
};

const quickBrowseRoutes: Record<QuickBrowseCategory, string> = {
  movies: "/explore/movies",
  shows: "/explore/shows",
  conversations: routes.conversations,
  collections: "/explore/collections",
  people: routes.people,
};

function QuickBrowseHeader({
  category,
  heading,
}: {
  category: QuickBrowseCategory;
  heading: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="mono text-offscript-lime">{quickBrowseNames[category]}</p>
        <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
          {heading}
        </DisplayText>
      </div>
      <Link
        className="mono border-b border-[#555] pb-1 no-underline hover:border-offscript-lime"
        href={quickBrowseRoutes[category]}
      >
        See all
      </Link>
    </div>
  );
}

function ExploreQuickBrowse({ category }: { category: QuickBrowseCategory }) {
  if (category === "movies" || category === "shows") {
    const previewTitles = titles
      .filter((title) =>
        category === "movies" ? title.kind === "Film" : title.kind === "Series",
      )
      .sort(
        (left, right) =>
          getDiscoverySignal(slugify(right.name)).trendScore -
          getDiscoverySignal(slugify(left.name)).trendScore,
      )
      .slice(0, 10);

    return (
      <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
        <QuickBrowseHeader category={category} heading="A focused selection" />
        <div className="flex flex-wrap items-start gap-x-[clamp(14px,3vw,40px)] gap-y-7">
          {previewTitles.map((title, index) => (
            <DiscoveryTitleTile
              title={title}
              width={[150, 120, 190, 100, 140][index % 5]}
              marginTop={[0, 16, 32, 8, 24][index % 5]}
              subtitle={`${title.name} · ${title.year}`}
              key={title.name}
            />
          ))}
        </div>
        {category === "shows" && (
          <p className="mono mt-8 text-offscript-muted">
            Only a few series are in the prototype catalogue.
          </p>
        )}
      </section>
    );
  }

  if (category === "conversations") {
    return (
      <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
        <QuickBrowseHeader
          category={category}
          heading="Conversations worth having"
        />
        <ConversationFeed initialTab="Trending" pageSize={6} detailLinks />
      </section>
    );
  }

  if (category === "collections") {
    return (
      <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
        <QuickBrowseHeader
          category={category}
          heading="Collections worth exploring"
        />
        <div className="grid grid-cols-3 gap-x-7 gap-y-9 max-md:grid-cols-1">
          {allCollections.slice(0, 6).map((collection) => (
            <CollectionPreview collection={collection} key={collection.title} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="px-page-gutter py-[clamp(48px,7vw,100px)]">
      <QuickBrowseHeader category={category} heading="People worth knowing" />
      <p className="mono mb-3 text-offscript-lime">
        The people behind the stories
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-[22px]">
        {industryPeople.slice(0, 8).map((person) => (
          <Link
            className="flex items-center gap-3.5 border-t border-[#333] pt-4 no-underline"
            href={`/people/${slugify(person.name)}`}
            key={person.name}
          >
            <Avatar hue={(person.name.length * 37) % 360} size="small" />
            <span>
              <strong>{person.name}</strong>
              <span className="mono block">
                {person.roles.join(" / ")} · {person.count} in catalogue
              </span>
            </span>
          </Link>
        ))}
      </div>
      <p className="mono mb-3 mt-9 text-offscript-lime">
        People who get it · OFFSCRIPT members
      </p>
      <div className="grid grid-cols-3 gap-6 max-md:grid-cols-1">
        {communityPeople.slice(0, 3).map((person) => {
          const activity = socialConversations.find(
            (conversation) => conversation.username === person.username,
          );
          return (
            <Link
              className="border-t border-[#333] pt-4 no-underline"
              href={`/members/${person.username}`}
              key={person.username}
            >
              <span className="flex items-center gap-3">
                <Avatar hue={person.hue} size="small" />
                <span>
                  <strong>@{person.username}</strong>
                  <span className="mono block">{person.name}</span>
                </span>
              </span>
              <p className="mono mt-3">{person.bio}</p>
              <p className="mono mt-3">
                {activity
                  ? `Active in “${activity.headline}”`
                  : "Selected for public activity"}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
