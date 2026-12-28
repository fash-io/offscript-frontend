"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { EmptyState } from "@/components/app/EmptyState";
import { FollowButton } from "@/components/app/FollowButton";
import { PageShell } from "@/components/app/PageShell";
import { TabList } from "@/components/shared/TabList";
import { BackToTopButton } from "@/components/explore/BackToTopButton";
import { ExploreCategoryNavigation } from "@/components/explore/ExploreCategoryNavigation";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { communityPeople, YOUR_WATCHED_TITLES } from "@/lib/data/community";
import { industryPeople } from "@/lib/data/people";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

type PeopleTab = "All" | "Industry" | "Members";

function titleForSlug(slug: string) {
  return titles.find((title) => slugify(title.name) === slug);
}

export function PeopleDirectoryPage() {
  const [tab, setTab] = useState<PeopleTab>("All");
  const [industryQuery, setIndustryQuery] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [profession, setProfession] = useState("All");
  const [peopleSort, setPeopleSort] = useState("For You");
  const [memberSort, setMemberSort] = useState("Most active");
  const [allQuery, setAllQuery] = useState("");
  const [industryFiltersOpen, setIndustryFiltersOpen] = useState(false);
  const [memberFiltersOpen, setMemberFiltersOpen] = useState(false);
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

  const memberMatches = useMemo(() => {
    const query = memberQuery.trim().toLowerCase();
    if (!query) return communityPeople;
    return communityPeople.filter((person) =>
      [person.name, person.username, person.bio, ...person.genres]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [memberQuery]);

  const allQueryNormalized = allQuery.trim().toLowerCase();
  const forYouIndustry = industryPeople
    .filter((person) =>
      !allQueryNormalized ||
      [person.name, person.roles.join(" "), ...person.titleSlugs]
        .join(" ")
        .toLowerCase()
        .includes(allQueryNormalized),
    )
    .slice(0, 3);
  const forYouMembers = communityPeople
    .filter((person) =>
      !allQueryNormalized ||
      [person.name, person.username, person.bio, ...person.genres]
        .join(" ")
        .toLowerCase()
        .includes(allQueryNormalized),
    )
    .slice(0, 3);

  return (
    <PageShell className="pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
      <DisplayText
        as="h1"
        className="mt-[6px] -ml-[.03em] text-[clamp(64px,11.5vw,180px)] leading-[.8] max-md:text-[64px]"
      >
        People<span className="text-offscript-lime">.</span>
      </DisplayText>
      <ExploreCategoryNavigation active="people" previewLinks />

      <TabList
        className="mb-5 mt-6 gap-[clamp(18px,3.4vw,40px)] overflow-x-auto"
        items={["All", "Industry", "Members"] as const}
        label="People areas"
        value={tab}
        onChange={setTab}
      />

      {tab === "All" && (
        <>
          <label className="mb-5 block max-w-[620px]">
            <span className="sr-only">Search people</span>
            <input
              className="block w-full border-0 border-b border-[#444] bg-transparent py-1.5 text-sm outline-none focus:border-offscript-lime"
              type="search"
              value={allQuery}
              onChange={(event) => setAllQuery(event.target.value)}
              placeholder="Search industry people or members"
            />
          </label>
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
                  style={{ "--h": (person.name.length * 37) % 360 } as React.CSSProperties}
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
                    {loggedIn && shared.length ? `${shared.length} titles in common. ` : ""}
                    {person.bio}
                  </span>
                  <FollowButton username={person.username} className="mt-1 w-fit" />
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === "Industry" && (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
            <button
              aria-expanded={industryFiltersOpen}
              className={`border-b-2 py-1.5 font-mono text-sm ${industryFiltersOpen ? "border-offscript-lime text-offscript-lime" : "border-[#555]"}`}
              type="button"
              onClick={() => setIndustryFiltersOpen((open) => !open)}
            >
              {industryFiltersOpen ? "Close filters" : "Filters"}
            </button>
            <label className="mono">
              Sort
              <select
                className="ml-2 border-b border-[#555] bg-transparent py-1 text-offscript-text"
                value={peopleSort}
                onChange={(event) => setPeopleSort(event.target.value)}
              >
                <option>For You</option>
                <option>Popular</option>
                <option>Known for</option>
              </select>
            </label>
            <span className="mono">
              {industryMatches.filter((person) => profession === "All" || person.roles.includes(profession)).length} results
            </span>
          </div>
          {industryFiltersOpen && (
            <div className="mb-7 border-y border-[#333] py-5">
              <p className="mono mb-2">Profession</p>
              <div className="flex flex-wrap gap-2">
                {["All", ...new Set(industryPeople.flatMap((person) => person.roles))].map((role) => (
                  <button
                    aria-pressed={profession === role}
                    className={`mono border px-3 py-1.5 ${profession === role ? "border-offscript-lime text-offscript-lime" : "border-[#444]"}`}
                    type="button"
                    key={role}
                    onClick={() => setProfession(role)}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          )}
          <label className="mb-5 block max-w-[620px]">
            <span className="sr-only">Find industry professionals</span>
            <input
              className="block w-full border-0 border-b border-[#444] bg-transparent py-1.5 text-sm outline-none focus:border-offscript-lime"
              type="search"
              value={industryQuery}
              placeholder="Search by name, profession or credit"
              onChange={(event) => setIndustryQuery(event.target.value)}
            />
          </label>
          {industryMatches.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-x-5 gap-y-7">
              {industryMatches
                .filter((person) =>
                  profession === "All" || person.roles.includes(profession),
                )
                .map((person) => (
                <Link
                  className="no-underline"
                  href={`/people/${slugify(person.name)}`}
                  key={person.name}
                >
                  <div
                    className="mb-2.5 grid aspect-[3/4] place-items-center bg-[linear-gradient(160deg,hsl(var(--h)_45%_38%),hsl(var(--h)_40%_12%))]"
                    style={{ "--h": (person.name.length * 37) % 360 } as React.CSSProperties}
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

      {tab === "Members" && (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
            <button
              aria-expanded={memberFiltersOpen}
              className={`border-b-2 py-1.5 font-mono text-sm ${memberFiltersOpen ? "border-offscript-lime text-offscript-lime" : "border-[#555]"}`}
              type="button"
              onClick={() => setMemberFiltersOpen((open) => !open)}
            >
              {memberFiltersOpen ? "Close filters" : "Filters"}
            </button>
            <label className="mono flex items-center gap-2">
              Sort
              <select
                className="border-b border-[#555] bg-transparent py-1 text-offscript-text"
                value={memberSort}
                onChange={(event) => setMemberSort(event.target.value)}
              >
                <option>Most active</option>
                <option>Most followed</option>
                <option>Recently joined</option>
              </select>
            </label>
            <span className="mono">{memberMatches.length} results</span>
          </div>
          {memberFiltersOpen && (
            <div className="mb-7 border-y border-[#333] py-5">
              <p className="mono mb-2">Discovery</p>
              <p className="text-sm text-offscript-muted">Members can be sorted by activity, followers or join date.</p>
            </div>
          )}
          <label className="mb-5 block max-w-[620px]">
            <span className="sr-only">Find OFFSCRIPT members</span>
            <input
              className="block w-full border-0 border-b border-[#444] bg-transparent py-1.5 text-sm outline-none focus:border-offscript-lime"
              type="search"
              value={memberQuery}
              placeholder="Search by name, username or interest"
              onChange={(event) => setMemberQuery(event.target.value)}
            />
          </label>
          {memberMatches.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-x-5 gap-y-7">
              {memberMatches.map((person) => (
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
                  <span className="text-sm italic text-offscript-muted">{person.bio}</span>
                  <FollowButton username={person.username} className="mt-1 w-fit" />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              eyebrow="No results"
              title={`No members match “${memberQuery}”.`}
              actions={
                <button
                  className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm"
                  type="button"
                  onClick={() => setMemberQuery("")}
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
      <BackToTopButton />
    </PageShell>
  );
}
