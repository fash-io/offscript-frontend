"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { Artwork } from "@/components/media/Artwork";
import { communityPeople, filmCollections, YOUR_WATCHED_TITLES } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { industryPeople } from "@/lib/data/people";
import { titles } from "@/lib/data/titles";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { slugify } from "@/lib/utils/slug";

type PeopleArea = "Industry" | "Community";
type IndustryRole = "All" | "Actors" | "Directors" | "Writers" | "Producers" | "Other";
type CommunityFilter = "All" | "Taste twins" | "Similar interests" | "Active in conversations";
type IndustrySort = "Catalogue credits" | "A–Z";
type CommunitySort = "Taste match" | "Recently active" | "A–Z";

const industryRoles: IndustryRole[] = [
  "All",
  "Actors",
  "Directors",
  "Writers",
  "Producers",
  "Other",
];
const roleNames: Record<Exclude<IndustryRole, "All" | "Other">, string> = {
  Actors: "Actor",
  Directors: "Director",
  Writers: "Writer",
  Producers: "Producer",
};

function titleForSlug(slug: string) {
  return titles.find((title) => slugify(title.name) === slug);
}

export default function PeoplePage() {
  const [area, setArea] = useState<PeopleArea>("Industry");
  const [role, setRole] = useState<IndustryRole>("All");
  const [communityFilter, setCommunityFilter] = useState<CommunityFilter>("All");
  const [industrySort, setIndustrySort] = useState<IndustrySort>("Catalogue credits");
  const [communitySort, setCommunitySort] = useState<CommunitySort>("Taste match");
  const [query, setQuery] = useState("");
  const { loggedIn } = usePrototypeState();
  const normalized = query.trim().toLowerCase();

  const visiblePeople = useMemo(() => {
    const matchesRole = (person: (typeof industryPeople)[number]) => {
      if (role === "All") return true;
      if (role === "Other") {
        return !person.roles.some((personRole) =>
          ["Actor", "Director", "Writer", "Producer"].includes(personRole),
        );
      }
      return person.roles.includes(roleNames[role]);
    };
    return industryPeople
      .filter(
        (person) =>
          matchesRole(person) &&
          (!normalized ||
            person.name.toLowerCase().includes(normalized) ||
            person.roles.some((personRole) =>
              personRole.toLowerCase().includes(normalized),
            )),
      )
      .sort((left, right) =>
        industrySort === "A–Z"
          ? left.name.localeCompare(right.name)
          : right.count - left.count || left.name.localeCompare(right.name),
      );
  }, [industrySort, normalized, role]);

  const visibleCommunity = useMemo(() => {
    const sharedTitles = (username: string) => {
      const person = communityPeople.find((entry) => entry.username === username);
      return (
        person?.watched.filter((slug) => YOUR_WATCHED_TITLES.includes(slug))
          .length ?? 0
      );
    };
    const activityAge = (username: string) =>
      allConversations.find((entry) => entry.username === username)
        ?.minutesAgo ?? Number.POSITIVE_INFINITY;
    return communityPeople
      .filter((person) => {
        const activity = allConversations.some(
          (entry) => entry.username === person.username,
        );
        const tasteTwin = loggedIn && sharedTitles(person.username) >= 3;
        const matchesFilter =
          communityFilter === "All" ||
          (communityFilter === "Taste twins" && tasteTwin) ||
          (communityFilter === "Similar interests" && person.genres.length > 0) ||
          (communityFilter === "Active in conversations" && activity);
        const matchesQuery =
          !normalized ||
          [person.username, person.name, person.bio, ...person.genres].some(
            (value) => value.toLowerCase().includes(normalized),
          );
        return matchesFilter && matchesQuery;
      })
      .sort((left, right) => {
        if (communitySort === "A–Z") return left.name.localeCompare(right.name);
        if (communitySort === "Recently active") {
          return activityAge(left.username) - activityAge(right.username);
        }
        if (loggedIn) {
          return (
            sharedTitles(right.username) - sharedTitles(left.username) ||
            left.name.localeCompare(right.name)
          );
        }
        return left.name.localeCompare(right.name);
      });
  }, [communityFilter, communitySort, loggedIn, normalized]);

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4 max-md:pt-[100px]">
      <DisplayText as="h1" className="mb-8 text-[clamp(48px,9vw,120px)]">
        People
      </DisplayText>
      <div className="mb-8 flex gap-8" role="tablist" aria-label="People area">
        {(["Industry", "Community"] as const).map((item) => (
          <button
            className={`border-b-2 pb-2 font-mono text-sm ${
              area === item
                ? "border-offscript-lime text-offscript-lime"
                : "border-transparent text-offscript-muted"
            }`}
            type="button"
            role="tab"
            aria-selected={area === item}
            key={item}
            onClick={() => setArea(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <label className="mb-7 block max-w-[620px]">
        <span className="sr-only">Search people</span>
        <input
          aria-label="Search people"
          className="w-full border-0 border-b border-[#4a4a4a] bg-transparent pb-3 text-xl text-inherit outline-none"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search names, roles or interests"
          value={query}
        />
      </label>

      {area === "Industry" ? (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-2" aria-label="Filter industry people">
            {industryRoles.map((item) => (
              <button
                aria-pressed={role === item}
                className={`mono border px-3 py-1.5 ${
                  role === item
                    ? "border-offscript-lime text-offscript-lime"
                    : "border-[#444] text-offscript-muted"
                }`}
                key={item}
                onClick={() => setRole(item)}
                type="button"
              >
                {item}
              </button>
            ))}
            <label className="mono ml-auto flex items-center gap-2 max-md:ml-0">
              Sort
              <select
                className="border-b border-[#555] bg-transparent py-1 text-offscript-text"
                onChange={(event) => setIndustrySort(event.target.value as IndustrySort)}
                value={industrySort}
              >
                <option className="bg-[#171717]" value="Catalogue credits">Catalogue credits</option>
                <option className="bg-[#171717]" value="A–Z">A–Z</option>
              </select>
            </label>
          </div>
          <p className="mono mb-3 text-offscript-muted">
            {visiblePeople.length} industry {visiblePeople.length === 1 ? "person" : "people"}
          </p>
          {visiblePeople.length ? (
            <div className="grid grid-cols-2 gap-x-8 gap-y-5 max-md:grid-cols-1">
              {visiblePeople.map((person) => {
                const credits = person.titleSlugs
                  .map(titleForSlug)
                  .filter((title) => title !== undefined)
                  .slice(0, 2);
                return (
                  <Link
                    className="flex items-center gap-3 border-t border-[#333] py-4 no-underline"
                    href={`/people/${slugify(person.name)}`}
                    key={person.name}
                  >
                    <Avatar hue={(person.name.length * 37) % 360} size="small" />
                    <span>
                      <strong>{person.name}</strong>
                      <span className="mono block">
                        {person.roles.join(" / ")} · {person.count} in catalogue
                      </span>
                      <span className="mono block text-offscript-muted">
                        {credits.map((title) => title.name).join(", ")}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="mono">No people match this filter yet.</p>
          )}
        </>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {(["All", ...(loggedIn ? ["Taste twins" as const] : []), "Similar interests", "Active in conversations"] as const).map((item) => (
              <button
                aria-pressed={communityFilter === item}
                className={`mono border px-3 py-1.5 ${
                  communityFilter === item
                    ? "border-offscript-lime text-offscript-lime"
                    : "border-[#444] text-offscript-muted"
                }`}
                key={item}
                onClick={() => setCommunityFilter(item)}
                type="button"
              >
                {item}
              </button>
            ))}
            <label className="mono ml-auto flex items-center gap-2 max-md:ml-0">
              Sort
              <select
                className="border-b border-[#555] bg-transparent py-1 text-offscript-text"
                onChange={(event) => setCommunitySort(event.target.value as CommunitySort)}
                value={communitySort}
              >
                <option className="bg-[#171717]" value="Taste match">Taste match</option>
                <option className="bg-[#171717]" value="Recently active">Recently active</option>
                <option className="bg-[#171717]" value="A–Z">A–Z</option>
              </select>
            </label>
          </div>
          {!loggedIn && (
            <p className="mono mb-5 text-offscript-muted">
              Browse public interests and activity. Shared-taste matches are available when signed in.
            </p>
          )}
          <p className="mono mb-3 text-offscript-muted">
            {visibleCommunity.length} community {visibleCommunity.length === 1 ? "member" : "members"}
          </p>
          {visibleCommunity.length ? (
            <div className="grid grid-cols-2 gap-x-8 gap-y-7 max-md:grid-cols-1">
              {visibleCommunity.map((person) => {
                const shared = person.watched.filter((slug) =>
                  YOUR_WATCHED_TITLES.includes(slug),
                );
                const activity = allConversations.find(
                  (entry) => entry.username === person.username,
                );
                const collections = filmCollections.filter(
                  (collection) => collection.username === person.username,
                );
                const recommendations = person.recommends
                  .slice(0, 3)
                  .map(titleForSlug)
                  .filter((title) => title !== undefined);
                return (
                  <article className="border-t border-[#333] pt-4" key={person.username}>
                    <Link
                      className="no-underline"
                      href={`/members/${person.username}`}
                    >
                      <span className="flex items-center gap-3">
                        <Avatar hue={person.hue} size="small" />
                        <span>
                          <strong>@{person.username}</strong>
                          <span className="mono block">{person.name}</span>
                        </span>
                      </span>
                      <p className="mono mt-3">{person.bio}</p>
                      {loggedIn && shared.length >= 3 ? (
                        <p className="mono mt-2 text-offscript-lime">
                          Taste twin · {shared.length} watched titles in common
                        </p>
                      ) : (
                        <p className="mono mt-2">{person.genres.join(" · ")}</p>
                      )}
                    </Link>
                    {loggedIn && shared.length > 0 && (
                      <p className="mono mt-2 text-offscript-muted">
                        Shared: {shared.slice(0, 3).map((slug) => titleForSlug(slug)?.name).filter(Boolean).join(", ")}
                      </p>
                    )}
                    {recommendations.length > 0 && (
                      <div className="mt-4 flex gap-2.5">
                        {recommendations.map((title) => (
                          <Link
                            className="block w-12"
                            href={title.kind === "Series" ? `/series/${slugify(title.name)}` : `/film/${slugify(title.name)}`}
                            key={title.name}
                            aria-label={`Open ${title.name}`}
                          >
                            <Artwork title={title} variant="p" />
                          </Link>
                        ))}
                      </div>
                    )}
                    {activity && (
                      <Link
                        className="mono mt-3 block no-underline hover:text-offscript-lime"
                        href={`/conversations/${activity.id}`}
                      >
                        Active in “{activity.headline}”
                      </Link>
                    )}
                    {collections.map((collection) => (
                      <Link
                        className="mono mt-2 block no-underline hover:text-offscript-lime"
                        href={`/collections/${slugify(collection.title)}`}
                        key={collection.title}
                      >
                        Public collection · {collection.title}
                      </Link>
                    ))}
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mono">No members match this filter yet.</p>
          )}
        </>
      )}
    </main>
  );
}
