"use client";

import { useState } from "react";
import Link from "next/link";
import { ConversationFeed } from "@/components/community/ConversationFeed";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { ActionButton } from "@/components/shared/ActionButton";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { LeadText } from "@/components/shared/LeadText";
import {
  filmCollections,
  communityPeople,
  YOUR_WATCHED_TITLES,
} from "@/lib/data/community";
import { titleGenres } from "@/lib/data/genres";
import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { slugify } from "@/lib/utils/slug";
import { routes } from "@/lib/constants/routes";

type DiscoveryTab = "For You" | "Following";

const suggestedSlugs = [
  "metropolis",
  "sherlock",
  "jumong",
  "nosferatu",
  "nanook-of-the-north",
  "carnival-of-souls",
  "the-general",
  "night-of-the-living-dead",
];
const radarSlugs = ["carnival-of-souls", "d-o-a", "the-last-man-on-earth"];

export function DiscoveryPage({
  initialTab = "For You",
}: {
  initialTab?: DiscoveryTab;
}) {
  const [tab, setTab] = useState<DiscoveryTab>(initialTab);
  const [selectedCollection, setSelectedCollection] = useState<number | null>(
    null,
  );
  const { following, loggedIn, toggleFollow } = usePrototypeState();
  const getTitle = (slug: string) =>
    titles.find((title) => slugify(title.name) === slug);

  return (
    <>
      <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:px-4 max-md:pt-[calc(var(--header-height)+36px)]">
        <div
          className="mb-[clamp(40px,6vw,72px)] flex flex-wrap gap-[clamp(16px,3vw,36px)]"
          role="tablist"
          aria-label="Discovery feed"
        >
          {(["For You", "Following"] as const).map((item) => (
            <button
              className={`font-display text-[clamp(32px,6vw,76px)] font-black uppercase leading-none [font-stretch:62%] transition-colors ${tab === item ? "text-offscript-text" : "text-[#555] hover:text-offscript-muted"}`}
              type="button"
              role="tab"
              aria-selected={tab === item}
              key={item}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </div>
        {tab === "For You" && (
          <div>
            {loggedIn && (
              <>
                <section className="mb-[clamp(64px,10vw,140px)] grid grid-cols-[minmax(0,1fr)_auto_auto] items-end gap-[clamp(20px,4vw,56px)] max-md:grid-cols-2 max-md:gap-5">
                  <div className="max-md:col-span-full">
                    <p className="mono text-offscript-lime">Tonight’s pick</p>
                    <DisplayText
                      as="h1"
                      className="my-[10px] mb-4 text-[clamp(48px,9vw,128px)]"
                    >
                      Sherlock Jr.
                    </DisplayText>
                    <LeadText>Because you watched The Kid.</LeadText>
                    <p className="mono">Comedy · Silent Cinema · 45 min</p>
                  </div>
                  {getTitle("sherlock-jr") && (
                    <DiscoveryTitleTile
                      title={getTitle("sherlock-jr")!}
                      width="min(30vw, 380px)"
                      hideLabel
                    />
                  )}
                  {getTitle("detour") && (
                    <DiscoveryTitleTile
                      title={getTitle("detour")!}
                      width="min(14vw, 140px)"
                      subtitle="Because you watched The Kid."
                    />
                  )}
                </section>
                <section className="mb-[clamp(64px,10vw,140px)]">
                  <DisplayText
                    as="h2"
                    className="mb-2 text-[clamp(36px,6vw,84px)] max-md:text-[clamp(42px,11vw,72px)]"
                  >
                    Taking over, near your taste
                  </DisplayText>
                  <TitleRow
                    slugs={suggestedSlugs}
                    widths={[150, 230, 120, 200, 100]}
                    label={recommendationReason}
                  />
                </section>
              </>
            )}
            <section className="mb-[clamp(64px,10vw,140px)]">
              <DisplayText
                as="h2"
                className="mb-2 text-[clamp(36px,6vw,84px)] max-md:text-[clamp(42px,11vw,72px)]"
              >
                Worth joining
              </DisplayText>
              <ConversationFeed />
            </section>
            <section className="mb-[clamp(64px,10vw,140px)]">
              <DisplayText
                as="h2"
                className="mb-2 text-[clamp(36px,6vw,84px)] max-md:text-[clamp(42px,11vw,72px)]"
              >
                Good taste, good company
              </DisplayText>
              <LeadText>Overlap is just titles you’ve both watched.</LeadText>
              {loggedIn ? (
                (() => {
                  const tasteTwins = communityPeople.filter(
                    (person) =>
                      person.watched.filter((slug) =>
                        YOUR_WATCHED_TITLES.includes(slug),
                      ).length >= 3,
                  );
                  const firstTwin = tasteTwins[0] ?? communityPeople[0];
                  const secondTwin = tasteTwins[1];
                  const shared = (person: (typeof communityPeople)[number]) =>
                    person.watched.filter((slug) =>
                      YOUR_WATCHED_TITLES.includes(slug),
                    );
                  const unseen = (person: (typeof communityPeople)[number]) =>
                    person.recommends.filter(
                      (slug) => !YOUR_WATCHED_TITLES.includes(slug),
                    );

                  return (
                    <>
                      <article className="mt-10 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-[clamp(20px,4vw,64px)] max-md:grid-cols-1">
                        <div>
                          <DisplayText
                            as="p"
                            className="mb-6 text-[clamp(56px,9vw,130px)] text-offscript-lime"
                          >
                            Taste twin
                          </DisplayText>
                          <div className="flex items-center gap-3.5 text-left">
                            <Avatar hue={firstTwin.hue} />
                            <span>
                              <h3 className="m-0 text-[18px] font-semibold">
                                @{firstTwin.username}
                              </h3>
                              <span className="mono">{firstTwin.name}</span>
                            </span>
                          </div>
                          <p className="my-[18px] font-sans text-[clamp(20px,2.4vw,30px)] font-medium italic leading-[1.2]">
                            “Apparently, we watch the same things.”
                          </p>
                          <p className="mono">
                            {shared(firstTwin).length} of{" "}
                            {firstTwin.watched.length} titles they’ve watched,
                            you’ve watched too
                          </p>
                          <ul className="my-[14px] mb-[22px] p-0 font-sans text-[15px] font-medium">
                            {shared(firstTwin).map((slug) => {
                              const title = getTitle(slug);
                              return title ? (
                                <li
                                  className="border-t border-[#333] py-[7px]"
                                  key={slug}
                                >
                                  {title.name}
                                </li>
                              ) : null;
                            })}
                          </ul>
                          <ActionButton
                            active={following.has(firstTwin.username)}
                            aria-pressed={following.has(firstTwin.username)}
                            onClick={() => toggleFollow(firstTwin.username)}
                          >
                            {following.has(firstTwin.username)
                              ? "Following"
                              : "Follow"}
                          </ActionButton>
                        </div>
                        <div>
                          <p className="mono">
                            What @{firstTwin.username} watches
                          </p>
                          <div className="mt-2.5 flex flex-wrap items-start gap-3">
                            {firstTwin.watched.map((slug) => {
                              const title = getTitle(slug);
                              return title ? (
                                <DiscoveryTitleTile
                                  title={title}
                                  width={72}
                                  hideLabel
                                  key={slug}
                                />
                              ) : null;
                            })}
                          </div>
                          <div className="mt-7 bg-offscript-surface p-6">
                            <p className="mono text-offscript-lime">
                              You haven’t seen these
                            </p>
                            <p className="mono">
                              Recommended by @{firstTwin.username}
                            </p>
                            <div className="mt-2.5 flex flex-wrap items-start gap-3">
                              {unseen(firstTwin)
                                .slice(0, 3)
                                .map((slug) => {
                                  const title = getTitle(slug);
                                  return title ? (
                                    <DiscoveryTitleTile
                                      title={title}
                                      width={140}
                                      hideLabel
                                      key={slug}
                                    />
                                  ) : null;
                                })}
                            </div>
                          </div>
                        </div>
                      </article>

                      {secondTwin && (
                        <article className="mt-14 grid grid-cols-[minmax(0,4fr)_minmax(0,3fr)_minmax(0,3fr)] items-start gap-6 border-t border-[#333] pt-6 max-md:grid-cols-1">
                          <div>
                            <div className="flex items-center gap-3.5 text-left">
                              <Avatar hue={secondTwin.hue} />
                              <span>
                                <h3 className="m-0 text-[18px] font-semibold">
                                  @{secondTwin.username}
                                </h3>
                                <span className="mono">{secondTwin.name}</span>
                              </span>
                            </div>
                            <p className="my-[14px] mono">
                              {shared(secondTwin).length} titles in common:{" "}
                              {shared(secondTwin)
                                .map((slug) => getTitle(slug)?.name)
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                            <ActionButton
                              active={following.has(secondTwin.username)}
                              aria-pressed={following.has(secondTwin.username)}
                              onClick={() => toggleFollow(secondTwin.username)}
                            >
                              {following.has(secondTwin.username)
                                ? "Following"
                                : "Follow"}
                            </ActionButton>
                          </div>
                          <div>
                            <p className="mono">Watches</p>
                            <div className="mt-2.5 flex flex-wrap gap-3">
                              {secondTwin.watched.slice(0, 4).map((slug) => {
                                const title = getTitle(slug);
                                return title ? (
                                  <DiscoveryTitleTile
                                    title={title}
                                    width={64}
                                    hideLabel
                                    key={slug}
                                  />
                                ) : null;
                              })}
                            </div>
                          </div>
                          <div>
                            <p className="mono">
                              Recommends · dots are new to you
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-3">
                              {secondTwin.recommends.slice(0, 3).map((slug) => {
                                const title = getTitle(slug);
                                const unseenToYou =
                                  !YOUR_WATCHED_TITLES.includes(slug);
                                return title ? (
                                  <div className="relative" key={slug}>
                                    {unseenToYou && (
                                      <span
                                        className="absolute right-1.5 top-1.5 z-[1] size-2 rounded-full bg-offscript-lime"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <DiscoveryTitleTile
                                      title={title}
                                      width={84}
                                      hideLabel
                                    />
                                  </div>
                                ) : null;
                              })}
                            </div>
                          </div>
                        </article>
                      )}

                      <Link
                        className="mt-6 border-b-2 border-offscript-lime font-mono text-xs font-medium uppercase"
                        href={routes.people}
                      >
                        Find people
                      </Link>
                    </>
                  );
                })()
              ) : (
                <p className="mono mt-8 border-t border-[#333] pt-5 text-offscript-muted">
                  Sign in to discover members who share your entertainment
                  taste.
                </p>
              )}
            </section>
            <section className="mb-[clamp(64px,10vw,140px)]">
              <DisplayText
                as="h2"
                className="mb-2 text-[clamp(36px,6vw,84px)] max-md:text-[clamp(42px,11vw,72px)]"
              >
                Collections
              </DisplayText>
              <p className="mono mb-3">Lists people made for the rest of us</p>
              {filmCollections.map((collection, index) => (
                <button
                  className="flex w-full flex-wrap items-center justify-between gap-5 border-t border-[#333] py-[18px] text-left"
                  type="button"
                  key={collection.title}
                  onClick={() => setSelectedCollection(index)}
                >
                  <DisplayText
                    as="span"
                    className="text-[clamp(30px,5vw,64px)]"
                  >
                    {collection.title}
                  </DisplayText>
                  <span className="mono">
                    by @{collection.username} · {collection.titleSlugs.length}{" "}
                    titles
                  </span>
                  <span className="flex pl-[14px]">
                    {collection.titleSlugs.map((slug) => {
                      const title = getTitle(slug);
                      return title ? (
                        <span
                          className="relative -ml-[14px] block h-[62px] w-[46px] overflow-hidden border-2 border-offscript-background [&_.artwork-surface]:h-full"
                          key={slug}
                        >
                          <Artwork title={title} />
                        </span>
                      ) : null;
                    })}
                  </span>
                </button>
              ))}
            </section>
            <section className="mb-[clamp(64px,10vw,140px)]">
              <DisplayText
                as="h2"
                className="mb-2 text-[clamp(36px,6vw,84px)] max-md:text-[clamp(42px,11vw,72px)]"
              >
                New, and under the radar
              </DisplayText>
              <TitleRow
                slugs={radarSlugs}
                widths={[140, 120, 150]}
                label={(title) => `Worth a look · ${title.name}`}
                muted
              />
            </section>
          </div>
        )}
        {tab === "Following" && (
          <div>
            <section className="mb-[clamp(64px,10vw,140px)]">
              <DisplayText
                as="h1"
                className="mb-5 text-[clamp(44px,8vw,112px)] max-md:text-[clamp(42px,11vw,72px)]"
              >
                {following.size
                  ? "From people you follow"
                  : "Nothing here yet."}
              </DisplayText>
              {!following.size && (
                <LeadText>
                  Follow people and what they watch lands here.
                </LeadText>
              )}
              {!following.size &&
                communityPeople.slice(0, 2).map((person) => (
                  <article
                    className="grid grid-cols-[minmax(180px,1fr)_minmax(180px,1fr)_auto] items-center gap-5 border-t border-[#3a3a3a] py-[18px] max-md:grid-cols-[1fr_auto]"
                    key={person.username}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar hue={person.hue} size="small" />
                      <span>
                        <strong>@{person.username}</strong>
                        <span className="mono block">{person.name}</span>
                      </span>
                    </div>
                    <p className="mono">Suggested for you</p>
                    <ActionButton
                      type="button"
                      onClick={() => toggleFollow(person.username)}
                    >
                      Follow
                    </ActionButton>
                  </article>
                ))}
              {[...following].map((username) => {
                const person = communityPeople.find(
                  (entry) => entry.username === username,
                );
                if (!person) return null;
                return (
                  <div className="mb-[clamp(64px,10vw,140px)]" key={username}>
                    <p className="mono">@{person.username} watched</p>
                    <TitleRow
                      slugs={person.watched.slice(0, 3)}
                      widths={[110, 150, 90]}
                    />
                  </div>
                );
              })}
            </section>
            <section className="mb-[clamp(64px,10vw,140px)]">
              <DisplayText
                as="h2"
                className="mb-2 text-[clamp(36px,6vw,84px)] max-md:text-[clamp(42px,11vw,72px)]"
              >
                Their conversations
              </DisplayText>
              <ConversationFeed initialTab="Following" />
            </section>
            <section className="mb-[clamp(64px,10vw,140px)]">
              <DisplayText
                as="h2"
                className="mb-2 text-[clamp(36px,6vw,84px)] max-md:text-[clamp(42px,11vw,72px)]"
              >
                New in Thriller
              </DisplayText>
              <TitleRow
                slugs={["detour", "d-o-a", "the-last-man-on-earth"]}
                widths={[150, 200, 110]}
              />
            </section>
          </div>
        )}
      </main>
      {selectedCollection !== null && (
        <div
          className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]"
          role="presentation"
          onMouseDown={() => setSelectedCollection(null)}
        >
          <dialog
            className="fixed left-1/2 top-1/2 m-0 max-h-[90vh] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent"
            open
            aria-label="Collection"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="sticky top-0 z-[2] float-right mx-4 mt-3.5 border-b-2 border-offscript-lime bg-offscript-surface p-1 font-mono text-xs font-medium uppercase"
              type="button"
              onClick={() => setSelectedCollection(null)}
            >
              Close
            </button>
            <div className="grid gap-4 p-7">
              <p className="mono text-offscript-lime">
                Collection · @{filmCollections[selectedCollection].username}
              </p>
              <DisplayText as="h2" className="text-4xl">
                {filmCollections[selectedCollection].title}
              </DisplayText>
              <TitleRow
                slugs={filmCollections[selectedCollection].titleSlugs}
              />
            </div>
          </dialog>
        </div>
      )}
    </>
  );
}

function TitleRow({
  slugs,
  widths = [150, 230, 120, 200, 100],
  label,
  muted = false,
}: {
  slugs: string[];
  widths?: number[];
  label?: (title: Title) => string;
  muted?: boolean;
}) {
  return (
    <div className="my-6 mb-[clamp(48px,8vw,100px)] flex flex-wrap items-start gap-x-[clamp(14px,3vw,40px)] gap-y-5 max-md:gap-x-3 max-md:gap-y-5">
      {slugs.map((slug, index) => {
        const title = titles.find((item: Title) => slugify(item.name) === slug);
        return title ? (
          <DiscoveryTitleTile
            title={title}
            width={widths[index % widths.length]}
            marginTop={(index * 43) % 70}
            subtitle={label?.(title)}
            key={slug}
            muted={muted}
          />
        ) : null;
      })}
    </div>
  );
}

function recommendationReason(title: Title) {
  const candidateGenres = titleGenres[slugify(title.name)] ?? [];
  const watched = titles.find(
    (item) =>
      YOUR_WATCHED_TITLES.includes(slugify(item.name)) &&
      (titleGenres[slugify(item.name)] ?? []).some((genre) =>
        candidateGenres.includes(genre),
      ),
  );
  return watched
    ? `Because you watched ${watched.name}`
    : "New to you, close to your taste";
}
