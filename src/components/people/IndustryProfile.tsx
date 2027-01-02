"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { usePublishing } from "@/components/publish/Publishing";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import { ActionButton } from "@/components/shared/ActionButton";
import { PageShell } from "@/components/app/PageShell";
import { SocialPost } from "@/components/app/SocialPost";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { allConversations } from "@/lib/data/conversation-directory";
import { getIndustryProfile, type Credit } from "@/lib/data/industry-profile";
import { industryProfiles } from "@/lib/data/member-industry-profiles";
import { industryPeople } from "@/lib/data/people";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

type IndustryPerson = { name: string; roles: string[] };

const PAGE = 8;
const control = "min-h-11 border border-[#333] bg-offscript-surface px-3 text-base";
const chip = "min-h-11 border border-[#333] px-3 text-sm aria-pressed:border-offscript-lime aria-pressed:text-offscript-lime";

const hrefOf = (name: string) => {
  const title = titles.find((item) => item.name === name);
  return title && `/${title.kind === "Series" ? "series" : "film"}/${slugify(name)}`;
};

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section className="mt-14 scroll-mt-24" id={id}>
      <DisplayText as="h2" className="mb-3 text-[clamp(34px,5vw,60px)]">{title}</DisplayText>
      {children}
    </section>
  );
}

function Poster({ credit }: { credit: Credit }) {
  const title = titles.find((item) => item.name === credit.name) ?? {
    name: credit.name, kind: "Film" as const, year: credit.year, hue: (credit.name.length * 37) % 360,
    shape: "p" as const, synopsis: "", director: "", runtime: 0, wikiTitle: credit.wiki ?? credit.name,
  };
  return <Artwork title={title} />;
}

function CreditRow({ credit, profession }: { credit: Credit; profession: string }) {
  const role = credit.roles[profession] ?? Object.values(credit.roles)[0];
  // Episode and season counts describe on-screen appearances, so only show them for acting.
  const acting = role === credit.roles.Actor;
  const href = hrefOf(credit.name);
  return (
    <li className="grid grid-cols-[48px_minmax(0,1fr)] gap-3 border-t border-[#333] py-4 md:grid-cols-[48px_minmax(0,1fr)_auto]">
      <Poster credit={credit} />
      <div className="min-w-0">
        {href ? <Link className="font-semibold underline-offset-4 hover:underline" href={href}>{credit.name}</Link> : <b>{credit.name}</b>}
        <span className="meta block">{role}</span>
        <span className="mono block">
          {credit.year}{credit.end && credit.end !== credit.year ? `–${credit.end}` : credit.ongoing ? "–present" : ""}
          {acting && credit.seasons ? ` · ${credit.seasons} ${credit.seasons === 1 ? "season" : "seasons"}` : ""}
          {acting && credit.episodes ? ` · ${credit.episodes} ${credit.episodes === 1 ? "episode" : "episodes"}` : ""}
        </span>
      </div>
      <span className="mono col-start-2 md:col-start-3">
        {credit.format}{credit.ongoing && <b className="ml-2 text-offscript-lime">Ongoing</b>}
      </span>
    </li>
  );
}

export function IndustryProfile({ person }: { person: IndustryPerson }) {
  const data = getIndustryProfile(person.name);
  const slug = slugify(person.name);
  const { following, toggleFollow, requireAuth } = usePrototypeState();
  const { open } = usePublishing();
  const [profession, setProfession] = useState(data.primary);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<{ kind: "genre" | "with"; value: string }>();
  const [limit, setLimit] = useState(PAGE);
  const filmography = useRef<HTMLDivElement>(null);

  // A genre or collaborator filter spans every profession, so its count stays true.
  const needle = query.trim().toLowerCase();
  const matches = data.credits.filter(
    (credit) =>
      (filter
        ? (filter.kind === "genre" ? credit.genres : credit.with).includes(filter.value)
        : credit.roles[profession]) &&
      `${credit.name} ${Object.values(credit.roles).join(" ")} ${credit.year}`.toLowerCase().includes(needle),
  );
  const show = (next?: typeof filter) => {
    setFilter(next);
    setQuery("");
    setLimit(PAGE);
    // Scroll after the list has re-rendered, so the target position is final.
    requestAnimationFrame(() => filmography.current?.scrollIntoView({ behavior: "auto" }));
  };
  const recent = data.credits.filter((credit) => credit.year >= 2024).slice(0, 4);
  const slugs = data.credits.map((credit) => slugify(credit.name));
  const conversations = allConversations.filter((item) => slugs.includes(item.titleSlug)).slice(0, 4);
  const followingPerson = following.has(person.name);
  const bio = data.bio ?? industryProfiles[slug]?.summary;
  const facts = [["Born", data.born], ["Birthplace", data.birthplace], ["Active", data.active]].filter(([, value]) => value);

  return (
    <PageShell className="block pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
      <section className="grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
        <div
          aria-hidden
          className="aspect-[3/4] w-[62%] p-4 font-display text-[96px] font-black text-[#f4f0e8]/50 [font-stretch:62%] md:order-2 md:w-full"
          style={{ background: `linear-gradient(160deg, hsl(${(person.name.length * 37) % 360} 45% 38%), hsl(${(person.name.length * 37) % 360} 40% 12%))` }}
        >
          {person.name[0]}
        </div>
        <div className="grid min-w-0 gap-4">
          <DisplayText as="h1" className="text-[clamp(52px,10vw,132px)]">{person.name}</DisplayText>
          <p className="m-0 font-semibold text-offscript-lime">{data.primary ?? person.roles[0]}</p>
          {bio && <p className="m-0 max-w-[60ch]">{bio}</p>}
          {facts.length > 0 && (
            <dl className="m-0 flex flex-wrap gap-x-8 gap-y-2">
              {facts.map(([label, value]) => (
                <div key={label}><dt className="mono">{label}</dt><dd className="m-0 text-sm">{value}</dd></div>
              ))}
            </dl>
          )}
          <div><ActionButton active={followingPerson} aria-pressed={followingPerson} onClick={() => toggleFollow(person.name)}>
            {followingPerson ? "Following" : "Follow"}
          </ActionButton></div>
        </div>
      </section>

      {data.knownFor.length > 0 && (
        <Section title="Known for">
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-4">
            {data.knownFor.map((credit) => (
              <li className="min-w-0" key={credit.name}>
                <Poster credit={credit} />
                <b className="mt-2 block text-sm">{credit.name}</b>
                <span className="meta block">{credit.roles[data.primary] ?? Object.values(credit.roles)[0]}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {data.upcoming && (
        <Section title="Upcoming">
          {data.upcoming.map((item) => (
            <p className="m-0 border-t border-[#333] py-4" key={item.name}>
              <b className="block">{item.name}</b>
              <span className="meta">{item.detail} · </span>
              <a className="meta underline" href={item.url} rel="noreferrer" target="_blank">Source: {item.source}</a>
            </p>
          ))}
        </Section>
      )}

      {data.credits.length > 0 && (
        <div className="scroll-mt-24" ref={filmography}>
          <Section title="Filmography">
            <div className="mb-3 flex flex-wrap gap-2">
              <input
                aria-label="Search filmography"
                className={`${control} min-w-0 flex-1`}
                onChange={(event) => { setQuery(event.target.value); setLimit(PAGE); }}
                placeholder="Search title, role or year"
                type="search"
                value={query}
              />
              {data.professions.length > 1 && (
                <select
                  aria-label="Profession"
                  className={control}
                  onChange={(event) => { setProfession(event.target.value); show(); }}
                  value={profession}
                >
                  {data.professions.map((role) => <option key={role}>{role}</option>)}
                </select>
              )}
            </div>
            <p className="meta" role="status">
              {matches.length} {matches.length === 1 ? "credit" : "credits"}, newest first
              {filter && (
                <button className="ml-2 min-h-11 underline" onClick={() => show()} type="button">
                  {filter.kind === "with" ? `With ${filter.value}` : filter.value}: clear
                </button>
              )}
            </p>
            <ul className="m-0 list-none p-0">
              {matches.slice(0, limit).map((credit) => <CreditRow credit={credit} profession={profession} key={credit.name} />)}
            </ul>
            {matches.some((credit) => credit.episodes) && <p className="mono">TV episode counts from TMDB.</p>}
            {matches.length > limit && (
              <button className={chip} onClick={() => setLimit(limit + PAGE)} type="button">Show more credits</button>
            )}
          </Section>
        </div>
      )}

      {data.collaborators.length > 0 && (
        <Section title="Frequent collaborators">
          {data.collaborators.map(([name, count]) => {
            const other = industryPeople.find((item) => item.name === name);
            return (
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-6 border-t border-[#333] px-0 py-5" key={name}>
                <div>
                  <b className="block font-display text-[clamp(30px,5vw,60px)] leading-[.9] [font-stretch:62%]">
                    {other ? <Link href={`/people/${slugify(name)}`}>{name}</Link> : name}
                  </b>
                  <span className="mono block">{other?.roles[0] ?? "Actor"}</span>
                </div>
                <button className="min-h-11 border border-dashed border-offscript-muted px-2 py-0.5 font-mono text-[11px] text-offscript-muted" onClick={() => show({ kind: "with", value: name })} type="button">
                  {count} shared {count === 1 ? "project" : "projects"}
                </button>
              </div>
            );
          })}
        </Section>
      )}
      {data.genres.length > 0 && (
        <Section title="Genres">
          <div className="flex flex-wrap gap-2">
            {data.genres.map(([genre, count]) => (
              <button aria-pressed={filter?.value === genre} className={chip} key={genre} onClick={() => show({ kind: "genre", value: genre })} type="button">
                {genre} <span className="text-offscript-muted">{count}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {recent.length > 0 && (
        <Section title="Recent work">
          <ul className="m-0 list-none p-0">
            {recent.map((credit) => <CreditRow credit={credit} profession={data.primary} key={credit.name} />)}
          </ul>
        </Section>
      )}

      {data.awards && (
        <Section title="Awards and recognition">
          {data.awards.map((award) => (
            <p className="m-0 border-t border-[#333] py-4" key={award.name + award.year}>
              <b className="block">{award.result}: {award.name}</b>
              <span className="meta">{award.work} · {award.year}</span>
            </p>
          ))}
        </Section>
      )}

      {conversations.length > 0 ? (
        <Section title="What the community says">
          {conversations.map((conversation) => (
            <SocialPost compact conversation={conversation} title={titles.find((title) => slugify(title.name) === conversation.titleSlug)} key={conversation.id} />
          ))}
        </Section>
      ) : null}
      {data.credits.length > 0 && (
        <button className={`${chip} mt-6`} onClick={() => requireAuth("start a conversation", () => open({ kind: "conversation", primary: `person:${slug}` }))} type="button">
          Start a conversation
        </button>
      )}

      {data.press && (
        <Section title="In the press">
          {data.press.map((item) => (
            <a className="block border-t border-[#333] py-4" href={item.url} key={item.url} rel="noreferrer" target="_blank">
              <b className="block underline">{item.headline}</b>
              <span className="meta">{item.source} · {item.date}</span>
            </a>
          ))}
        </Section>
      )}
    </PageShell>
  );
}
