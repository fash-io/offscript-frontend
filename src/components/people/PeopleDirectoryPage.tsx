"use client";

import { Fragment, useMemo, useState } from "react";
import { DisplayText } from "@/components/shared/DisplayText";
import { EmptyState } from "@/components/app/EmptyState";
import { PageShell } from "@/components/app/PageShell";
import { TabList } from "@/components/shared/TabList";
import { BackToTopButton } from "@/components/explore/BackToTopButton";
import { ExploreCategoryNavigation } from "@/components/explore/ExploreCategoryNavigation";
import { communityPeople, YOUR_WATCHED_TITLES } from "@/lib/data/community";
import { IndustryCard, MemberCard } from "@/components/people/PersonCard";
import { allConversations } from "@/lib/data/conversation-directory";
import { industryProfiles } from "@/lib/data/member-industry-profiles";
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
  const [peopleSort, setPeopleSort] = useState("Most credits");
  const [memberSort, setMemberSort] = useState("Shared taste");
  const [allQuery, setAllQuery] = useState("");
  const [industryFiltersOpen, setIndustryFiltersOpen] = useState(false);
  const [memberFiltersOpen, setMemberFiltersOpen] = useState(false);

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
  const matches = (text: string) =>
    !allQueryNormalized || text.toLowerCase().includes(allQueryNormalized);
  const [genre, setGenre] = useState("All");

  const shared = (person: (typeof communityPeople)[number]) =>
    person.watched.filter((slug) => YOUR_WATCHED_TITLES.includes(slug)).length;
  const talk = (username: string) =>
    allConversations.filter((item) => item.username === username).length;

  const industryList = industryMatches
    .filter(
      (person) => profession === "All" || person.roles.includes(profession),
    )
    .sort((a, b) =>
      peopleSort === "A–Z" ? a.name.localeCompare(b.name) : b.count - a.count,
    );
  const memberList = memberMatches
    .filter((person) => genre === "All" || person.genres.includes(genre))
    .sort((a, b) =>
      memberSort === "A–Z"
        ? a.name.localeCompare(b.name)
        : memberSort === "Most conversations"
          ? talk(b.username) - talk(a.username)
          : shared(b) - shared(a),
    );

  // All: people with a story to tell, alternating industry and member.
  const industryAll = industryPeople
    .filter(
      (person) => industryProfiles[slugify(person.name)] || allQueryNormalized,
    )
    .filter((person) =>
      matches([person.name, ...person.roles, ...person.titleSlugs].join(" ")),
    )
    .slice(0, 6);
  const membersAll = [...communityPeople]
    .filter((person) =>
      matches(
        [person.name, person.username, person.bio, ...person.genres].join(" "),
      ),
    )
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, 6);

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
          {industryAll.length + membersAll.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
              {Array.from(
                { length: Math.max(industryAll.length, membersAll.length) },
                (_, index) => (
                  <Fragment key={index}>
                    {industryAll[index] && (
                      <IndustryCard person={industryAll[index]} />
                    )}
                    {membersAll[index] && (
                      <MemberCard person={membersAll[index]} />
                    )}
                  </Fragment>
                ),
              )}
            </div>
          ) : (
            <p className="mono py-8">No one matches “{allQuery}”.</p>
          )}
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
                <option>Most credits</option>
                <option>A–Z</option>
              </select>
            </label>
            <span className="mono">{industryList.length} results</span>
          </div>
          {industryFiltersOpen && (
            <div className="mb-7 border-y border-[#333] py-5">
              <p className="mono mb-2">Profession</p>
              <div className="flex flex-wrap gap-2">
                {[
                  "All",
                  ...new Set(industryPeople.flatMap((person) => person.roles)),
                ].map((role) => (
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
          {industryList.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
              {industryList.map((person) => (
                <IndustryCard key={person.name} person={person} />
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
                <option>Shared taste</option>
                <option>Most conversations</option>
                <option>A–Z</option>
              </select>
            </label>
            <span className="mono">{memberList.length} results</span>
          </div>
          {memberFiltersOpen && (
            <div className="mb-7 border-y border-[#333] py-5">
              <p className="mono mb-2">Interest</p>
              <div className="flex flex-wrap gap-2">
                {[
                  "All",
                  ...new Set(
                    communityPeople.flatMap((person) => person.genres),
                  ),
                ].map((item) => (
                  <button
                    aria-pressed={genre === item}
                    className={`mono min-h-10 border px-3 ${genre === item ? "border-offscript-lime text-offscript-lime" : "border-[#444]"}`}
                    key={item}
                    onClick={() => setGenre(item)}
                    type="button"
                  >
                    {item}
                  </button>
                ))}
              </div>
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
          {memberList.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
              {memberList.map((person) => (
                <MemberCard key={person.username} person={person} />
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
