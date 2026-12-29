"use client";

import Link from "next/link";
import { useState } from "react";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { LeadText } from "@/components/shared/LeadText";
import { ExploreBrowseBy } from "@/components/explore/ExploreBrowseBy";
import { InASentence, Overlooked, TalkingAbout } from "@/components/explore/ExploreSections";
import { IndustryCard, MemberCard } from "@/components/people/PersonCard";
import { moods } from "@/lib/data/moods";
import { industryProfiles } from "@/lib/data/member-industry-profiles";
import { allCollections } from "@/lib/data/collections";
import {
  communityPeople,
  filmCollections,
} from "@/lib/data/community";
import { editorialCollections, editorialFeatures } from "@/lib/data/editorial";
import { titleGenres, type Genre } from "@/lib/data/genres";
import { industryPeople } from "@/lib/data/people";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { routes } from "@/lib/constants/routes";
import {
  ExploreCategoryNavigation,
  type ExploreCategoryId,
} from "@/components/explore/ExploreCategoryNavigation";
import { PageShell } from "../app/PageShell";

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

export function CollectionPreview({
  collection,
  splitLinks = false,
}: {
  collection: (typeof allCollections)[number];
  /** Separate links for the collection, its creator and each title. */
  splitLinks?: boolean;
}) {
  const href = `/collections/${slugify(collection.title)}`;
  const Card = splitLinks ? "article" : Link;
  const Art = splitLinks ? Link : "span";

  return (
    <Card
      className="grid content-start gap-3.5 border-t border-[#333] pt-4 text-left no-underline"
      href={href}
    >
      <Art
        aria-label={splitLinks ? `Open ${collection.title}` : undefined}
        className="relative block h-[200px] overflow-hidden bg-[hsl(35_40%_14%)]"
        href={href}
      >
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
      </Art>
      <DisplayText
        as="span"
        className="text-[clamp(30px,5vw,64px)] leading-[.84]"
      >
        {splitLinks ? (
          <Link className="no-underline hover:text-offscript-lime" href={href}>
            {collection.title}
          </Link>
        ) : (
          collection.title
        )}
      </DisplayText>
      <span className="mono">
        {collection.editorial ? "OFFSCRIPT collection" : "Community collection"}
        {" · "}
        {collection.titleSlugs.length} titles
        {!collection.editorial && (
          <>
            {" · "}
            {splitLinks ? (
              <Link href={`/members/${collection.username}`}>
                @{collection.username}
              </Link>
            ) : (
              `@${collection.username}`
            )}
          </>
        )}
      </span>
      {splitLinks && (
        <span className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {collection.titleSlugs.slice(0, 3).map((slug) => {
            const title = getTitle(slug);
            return title ? (
              <Link
                className="py-1 underline decoration-offscript-muted underline-offset-4 hover:text-offscript-lime"
                href={`/${title.kind === "Series" ? "series" : "film"}/${slug}`}
                key={slug}
              >
                {title.name}
              </Link>
            ) : null;
          })}
        </span>
      )}
    </Card>
  );
}

export function EditorialExplorePage() {
  const [featureIndex, setFeatureIndex] = useState(0);
  const feature = editorialFeatures[featureIndex];
  const spotlightTitles = feature.titleSlugs
    .slice(0, 3)
    .map(getTitle)
    .filter((title) => title !== undefined);

  return (
    <PageShell className="pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
      <section>
        <DisplayText
          as="h1"
          className="mt-[6px] -ml-[.03em] text-[clamp(64px,11.5vw,180px)] leading-[.8] max-md:text-[64px]"
        >
          EXPLORE
          <b className="text-offscript-lime">.</b>
        </DisplayText>
        <LeadText className="mt-4 mb-3 max-w-[34ch] !text-[clamp(18px,2.2vw,26px)] italic">
          Find something worth watching. Find something worth talking about.
        </LeadText>
        <form action={routes.search} className="flex max-w-[520px] items-center gap-3" role="search">
          <label className="sr-only" htmlFor="explore-search">Search OFFSCRIPT</label>
          <input
            className="min-h-11 min-w-0 flex-1 border-0 border-b border-[#555] bg-transparent text-base outline-none focus:border-offscript-lime"
            id="explore-search"
            name="q"
            placeholder="Titles, people, collections"
            type="search"
          />
          <button className="min-h-11 rounded-[3px] bg-offscript-lime px-4 text-sm font-semibold text-[#171717]" type="submit">
            Search
          </button>
        </form>
      </section>

      <ExploreCategoryNavigation active="all" />

          <section className="relative grid grid-cols-12 items-end gap-x-6 md:px-[clamp(16px,4vw,48px)] pb-[clamp(48px,7vw,100px)] pt-[clamp(20px,3vw,36px)] max-lg:block">
            <div className="relative col-[1/8] row-start-1 min-h-[clamp(300px,36vw,500px)] max-lg:row-auto max-lg:min-h-[62vw]">
              {spotlightTitles.map((title, index) => {
                const position =
                  index === 0
                    ? "left-[10%] top-0 w-[34%]"
                    : index === 1
                      ? "left-[20%] bottom-[20%] w-[44%]"
                      : "left-0 bottom-[8%] w-[17%]";
                return (
                  <div
                    className={`absolute ${position} ${
                      index === 2
                        ? "max-lg:hidden"
                        : index === 0
                          ? "max-lg:left-[10%] max-lg:top-0 max-lg:w-[34%]"
                          : "max-lg:left-[40%] max-lg:bottom-10 max-lg:w-[44%]"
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
            <div className="col-[6/-1] row-start-1 pb-4 max-lg:col-auto max-lg:row-auto -mt-[12vw] min-[560px]:-mt-[8vw]">
              <div className="max-sm:h-48">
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
                  className="my-[10px] mb-4 text-[clamp(36px,5.6vw,84px)] leading-[.84] [text-shadow:0_4px_40px_rgba(10,10,10,.65)]"
                >
                  {feature.title}
                </DisplayText>
                <LeadText className="max-w-[36ch]">{feature.intro}</LeadText>
                <p className="mono mt-3">
                  {feature.username
                    ? `Selected by @${feature.username} · Not OFFSCRIPT-authored`
                    : "By the OFFSCRIPT editorial team"}
                </p>
              </div>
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

          <section className="py-[clamp(30px,7vw,100px)]">
            <div className="mb-6">
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                What is everyone talking about?
              </DisplayText>
            </div>
            <TalkingAbout />
          </section>

          <section className="py-[clamp(30px,7vw,100px)]">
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
                    href={`/explore/movies?mood=${mood.id}`}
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

          <section className="py-[clamp(30px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">
                Conversations worth having
              </p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                Say it in a sentence.
              </DisplayText>
              <LeadText className="max-w-[46ch] mt-2">
                A thought, a question or a rant is enough to start a conversation.
              </LeadText>
            </div>
            <InASentence />
            <Link
              className="mono mt-6 inline-block border-b-2 border-offscript-lime no-underline"
              href={routes.conversations}
            >
              See all
            </Link>
          </section>

          <section className="py-[clamp(30px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">
                Collections worth exploring
              </p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                Taste, arranged.
              </DisplayText>
            </div>
            <p className="mono mb-3 text-offscript-lime">From the community</p>
            <div className="grid grid-cols-3 gap-x-7 gap-y-9 max-md:grid-cols-1">
              {filmCollections.map((collection) => (
                <CollectionPreview collection={collection} key={collection.title} splitLinks />
              ))}
            </div>
            <p className="mono mb-3 mt-12 text-offscript-lime">OFFSCRIPT Editorial</p>
            <div className="grid grid-cols-3 gap-x-7 gap-y-9 max-md:grid-cols-1">
              {editorialCollections.slice(0, 3).map((collection) => (
                <CollectionPreview collection={collection} key={collection.title} splitLinks />
              ))}
            </div>
          </section>

          <section className="py-[clamp(30px,7vw,100px)]">
            <div className="mb-6">
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                The people behind the stories, and the ones who get it.
              </DisplayText>
            </div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <p className="mono text-offscript-lime">
                The people behind the stories
              </p>
              <Link
                className="mono shrink-0 border-b border-[#555] pb-1 no-underline hover:border-offscript-lime"
                href={routes.people}
              >
                See all people ↗
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
              {industryPeople
                .filter((person) => industryProfiles[slugify(person.name)])
                .slice(0, 3)
                .map((person) => (
                  <IndustryCard key={person.name} person={person} />
                ))}
            </div>
            <p className="mono mt-10 text-offscript-lime">People who get it · OFFSCRIPT members</p>
            <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
              {communityPeople.slice(0, 3).map((person) => (
                <MemberCard key={person.username} person={person} />
              ))}
            </div>
          </section>

          <section className="py-[clamp(30px,7vw,100px)]">
            <div className="mb-6">
              <p className="mono text-offscript-lime">Browse the overlooked</p>
              <DisplayText as="h2" className="mt-2 text-[clamp(36px,6vw,84px)]">
                Not everything good gets the attention.
              </DisplayText>
              <LeadText className="mt-2 max-w-[46ch]">Lower-visibility titles from across the catalogue.</LeadText>
            </div>
            <Overlooked />
          </section>
    </PageShell>
  );
}
