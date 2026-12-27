"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { EmptyState } from "@/components/app/EmptyState";
import { FollowButton } from "@/components/app/FollowButton";
import { PageShell } from "@/components/app/PageShell";
import { TabList } from "@/components/shared/TabList";
import { ExploreCategoryNavigation } from "@/components/explore/ExploreCategoryNavigation";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { communityPeople, YOUR_WATCHED_TITLES } from "@/lib/data/community";
import { industryPeople } from "@/lib/data/people";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

type PeopleTab = "For You" | "Industry" | "Community";

function titleForSlug(slug: string) {
  return titles.find((title) => slugify(title.name) === slug);
}

export function PeopleDirectoryPage() {
  const [tab, setTab] = useState<PeopleTab>("For You");
  const [industryQuery, setIndustryQuery] = useState("");
  const [communityQuery, setCommunityQuery] = useState("");
  const { loggedIn } = usePrototypeState();

  const industryMatches = useMemo(() => {
    const query = industryQuery.trim().toLowerCase();
    if (!query) return industryPeople.slice(0, 18);
    return industryPeople.filter((person) =>
      [
        person.name,
        person.roles.join(" "),
        ...person.titleSlugs.map((slug) => titleForSlug(slug)?.name ?? slug),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [industryQuery]);

  const communityMatches = useMemo(() => {
    const query = communityQuery.trim().toLowerCase();
    if (!query) return communityPeople;
    return communityPeople.filter((person) =>
      [person.name, person.username, person.bio, ...person.genres]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [communityQuery]);

  const forYouIndustry = industryPeople.slice(0, 3);
  const forYouMembers = communityPeople.slice(0, 3);

  return (
    <PageShell className="pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
      <DisplayText
        as="h1"
        className="mt-[6px] -ml-[.03em] text-[clamp(64px,11.5vw,180px)] leading-[.8] max-md:text-[64px]"
      >
        People<span className="text-offscript-lime">.</span>
      </DisplayText>

      <ExploreCategoryNavigation active="people" />

      <TabList
        className="mb-5 mt-6 gap-[clamp(18px,3.4vw,40px)] overflow-x-auto"
        items={["For You", "Industry", "Community"] as const}
        label="People areas"
        value={tab}
        onChange={setTab}
      />

      {tab === "For You" && (
        <>
          <p className="mb-5 max-w-[56ch] font-sans text-sm italic text-offscript-muted">
            Chosen for shared taste, collections and conversations. Not for
            follower counts.
          </p>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-x-5 gap-y-7">
            {forYouIndustry.map((person, index) => (
              <Link
                className="no-underline"
                href={`/people/${slugify(person.name)}`}
                key={person.name}
              >
                <div
                  className="mb-2.5 grid aspect-[3/4] place-items-center bg-[linear-gradient(160deg,hsl(var(--h)_45%_38%),hsl(var(--h)_40%_12%))]"
                  style={
                    {
                      "--h": (person.name.length * 37) % 360,
                    } as React.CSSProperties
                  }
                >
                  <span className="font-display text-[64px] font-black text-[#f4f0e8] [font-stretch:62%]">
                    {person.name[0]}
                  </span>
                </div>
                <b className="block text-lg">{person.name}</b>
                <span className="mono block">{person.roles.join(" · ")}</span>
                <span className="mono mt-1 block">
                  {index === 0
                    ? "Because you follow silent comedy."
                    : person.titleSlugs
                        .slice(0, 2)
                        .map((slug) => titleForSlug(slug)?.name)
                        .filter(Boolean)
                        .join(" · ")}
                </span>
              </Link>
            ))}
            {forYouMembers.map((person) => {
              const shared = person.watched.filter((slug) =>
                YOUR_WATCHED_TITLES.includes(slug),
              );
              return (
                <div
                  className="grid content-start gap-[6px] border-t border-[#333] pt-3.5"
                  key={person.username}
                >
                  <Link
                    className="flex items-center gap-3 no-underline"
                    href={`/members/${person.username}`}
                  >
                    <Avatar hue={person.hue} size="small" />
                    <span>
                      <b className="block">{person.name}</b>
                      <span className="mono block">@{person.username}</span>
                    </span>
                  </Link>
                  <span className="mono">{person.genres.join(" · ")}</span>
                  <span className="text-sm italic text-offscript-muted">
                    {loggedIn && shared.length
                      ? `${shared.length} titles in common. `
                      : ""}
                    {person.bio}
                  </span>
                  <FollowButton
                    username={person.username}
                    className="mt-1 w-fit"
                  />
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === "Industry" && (
        <>
          <label className="mb-5 block max-w-[520px]">
            <span className="mono mb-1 block">Find industry professionals</span>
            <input
              className="block w-full border-0 border-b-2 border-[#333] bg-transparent pb-2.5 text-xl font-semibold outline-none focus:border-offscript-lime"
              type="search"
              value={industryQuery}
              placeholder="Search by name, profession or credit"
              onChange={(event) => setIndustryQuery(event.target.value)}
            />
          </label>
          {industryMatches.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-x-5 gap-y-7">
              {industryMatches.map((person) => (
                <Link
                  className="no-underline"
                  href={`/people/${slugify(person.name)}`}
                  key={person.name}
                >
                  <div
                    className="mb-2.5 grid aspect-[3/4] place-items-center bg-[linear-gradient(160deg,hsl(var(--h)_45%_38%),hsl(var(--h)_40%_12%))]"
                    style={
                      {
                        "--h": (person.name.length * 37) % 360,
                      } as React.CSSProperties
                    }
                  >
                    <span className="font-display text-[64px] font-black text-[#f4f0e8] [font-stretch:62%]">
                      {person.name[0]}
                    </span>
                  </div>
                  <b className="block text-lg">{person.name}</b>
                  <span className="mono block">{person.roles.join(" · ")}</span>
                  <span className="mono mt-1 block">
                    {person.titleSlugs
                      .slice(0, 3)
                      .map((slug) => titleForSlug(slug)?.name)
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              eyebrow="No results"
              title={`No industry professionals match “${industryQuery}”.`}
              actions={
                <button
                  className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm"
                  type="button"
                  onClick={() => setIndustryQuery("")}
                >
                  Clear search
                </button>
              }
            >
              Try a name or an interest.
            </EmptyState>
          )}
        </>
      )}

      {tab === "Community" && (
        <>
          <label className="mb-5 block max-w-[520px]">
            <span className="mono mb-1 block">Find OFFSCRIPT members</span>
            <input
              className="block w-full border-0 border-b-2 border-[#333] bg-transparent pb-2.5 text-xl font-semibold outline-none focus:border-offscript-lime"
              type="search"
              value={communityQuery}
              placeholder="Search by name, username or interest"
              onChange={(event) => setCommunityQuery(event.target.value)}
            />
          </label>
          {communityMatches.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-x-5 gap-y-7">
              {communityMatches.map((person) => (
                <div
                  className="grid content-start gap-[6px] border-t border-[#333] pt-3.5"
                  key={person.username}
                >
                  <Link
                    className="flex items-center gap-3 no-underline"
                    href={`/members/${person.username}`}
                  >
                    <Avatar hue={person.hue} size="small" />
                    <span>
                      <b className="block">{person.name}</b>
                      <span className="mono block">@{person.username}</span>
                    </span>
                  </Link>
                  <span className="mono">{person.genres.join(" · ")}</span>
                  <span className="text-sm italic text-offscript-muted">
                    {person.bio}
                  </span>
                  <FollowButton
                    username={person.username}
                    className="mt-1 w-fit"
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              eyebrow="No results"
              title={`No members match “${communityQuery}”.`}
              actions={
                <button
                  className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm"
                  type="button"
                  onClick={() => setCommunityQuery("")}
                >
                  Clear search
                </button>
              }
            >
              Try a name or an interest.
            </EmptyState>
          )}
        </>
      )}
    </PageShell>
  );
}
