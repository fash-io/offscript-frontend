"use client";

import Link from "next/link";
import { FollowButton } from "@/components/app/FollowButton";
import { findTitle, titleHref } from "@/components/feed/titles";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { YOUR_WATCHED_TITLES, communityPeople } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { industryProfiles } from "@/lib/data/member-industry-profiles";
import { allCollections } from "@/lib/data/collections";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import type { industryPeople } from "@/lib/data/people";
import { slugify } from "@/lib/utils/slug";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

function Card({
  href,
  followKey,
  name,
  label,
  hue,
  children,
}: {
  href: string;
  followKey: string;
  name: string;
  label: string;
  hue: number;
  children: React.ReactNode;
}) {
  return (
    <article className="flex flex-col items-start gap-2.5 border-t border-[#333] pt-4">
      <Link className="flex items-center gap-3 no-underline" href={href}>
        <InitialAvatar hue={hue} initials={initials(name)} large />
        <span>
          <span className="mono block text-offscript-lime">{label}</span>
          <b className="block text-lg">{name}</b>
        </span>
      </Link>
      {children}
      <FollowButton className="mt-auto" username={followKey} />
    </article>
  );
}

export function IndustryCard({
  person,
}: {
  person: (typeof industryPeople)[number];
}) {
  const note = industryProfiles[slugify(person.name)]?.knownFor[0];
  const works = person.titleSlugs
    .slice(0, 3)
    .flatMap((slug) => findTitle(slug) ?? []);
  return (
    <Card
      followKey={person.name}
      hue={(person.name.length * 37) % 360}
      href={`/people/${slugify(person.name)}`}
      label={`Industry · ${person.roles.join(" / ")}`}
      name={person.name}
    >
      {note && (
        <p className="m-0 text-sm text-offscript-muted">{note.reason}</p>
      )}
      <p className="m-0 flex flex-wrap gap-x-3 text-sm">
        {works.map((title) => (
          <Link
            className="py-1 underline underline-offset-4"
            href={titleHref(title)}
            key={title.name}
          >
            {title.name}
          </Link>
        ))}
      </p>
    </Card>
  );
}

export function MemberCard({
  person,
}: {
  person: (typeof communityPeople)[number];
}) {
  const { loggedIn } = usePrototypeState();
  const shared = person.watched.filter((slug) =>
    YOUR_WATCHED_TITLES.includes(slug),
  ).length;
  const talk = allConversations.find(
    (item) => item.username === person.username && !item.spoiler,
  );
  const collection = allCollections.find(
    (item) => !item.editorial && item.username === person.username,
  );
  return (
    <Card
      followKey={person.username}
      hue={person.hue}
      href={`/members/${person.username}`}
      label={`Member · @${person.username}`}
      name={person.name}
    >
      <p className="m-0 text-sm italic text-offscript-muted">
        {loggedIn && shared > 0 && `${shared} titles in common. `}
        {person.bio}
      </p>
      <span className="mono">{person.genres.join(" · ")}</span>
      {talk && (
        <Link
          className="text-sm underline underline-offset-4"
          href={`/conversations/${talk.id}`}
        >
          “{talk.headline}”
        </Link>
      )}
      {collection && (
        <Link
          className="mono underline"
          href={`/collections/${slugify(collection.title)}`}
        >
          Collection: {collection.title}
        </Link>
      )}
    </Card>
  );
}
