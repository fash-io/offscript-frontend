import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

export type MemberProfile = {
  username: string;
  bestSlugs: string[];
  worthSlugs: Array<{ slug: string; reason: string }>;
  collections: Array<{ title: string; slugs: string[] }>;
  followers: number;
  following: number;
};

export type IndustryProfile = {
  slug: string;
  name: string;
  roles: string[];
  summary: string;
  knownFor: Array<{ slug: string; reason: string }>;
  collaborators: Array<{
    name: string;
    relationship: string;
    sampleCount: number;
  }>;
};

export const memberProfiles: Record<string, MemberProfile> = {
  "maro.k": {
    username: "maro.k",
    bestSlugs: [
      "nosferatu",
      "metropolis",
      "the-general",
      "the-kid",
      "carnival-of-souls",
    ],
    worthSlugs: [
      { slug: "detour", reason: "For anyone who likes bad luck as a plot." },
      { slug: "charade", reason: "For when you want a thriller that is also fun." },
      { slug: "safety-last", reason: "For the clock scene alone." },
    ],
    collections: [
      {
        title: "Silent comedy, ranked by laughs",
        slugs: ["the-general", "sherlock-jr", "the-kid"],
      },
      {
        title: "Horror for people who do not like horror",
        slugs: ["nosferatu", "haxan"],
      },
    ],
    followers: 128,
    following: 64,
  },
  "tola_3am": {
    username: "tola_3am",
    bestSlugs: [
      "the-gold-rush",
      "safety-last",
      "the-kid",
      "carnival-of-souls",
      "the-phantom-of-the-opera",
    ],
    worthSlugs: [
      { slug: "charade", reason: "A fast movie with a softer ending than it seems." },
      { slug: "detour", reason: "Bad decisions, beautifully played." },
    ],
    collections: [
      {
        title: "Comfort rewatches",
        slugs: ["the-gold-rush", "the-kid", "safety-last"],
      },
    ],
    followers: 96,
    following: 47,
  },
  "sade.s": {
    username: "sade.s",
    bestSlugs: [
      "nosferatu",
      "metropolis",
      "the-kid",
      "the-general",
      "battleship-potemkin",
    ],
    worthSlugs: [
      { slug: "detour", reason: "Every choice narrows the door behind it." },
      { slug: "carnival-of-souls", reason: "For the atmosphere, not the answers." },
    ],
    collections: [
      {
        title: "Rainy-day slow cinema",
        slugs: ["the-kid", "nosferatu", "sherlock-jr", "detour"],
      },
    ],
    followers: 112,
    following: 58,
  },
};

export const industryProfiles: Record<string, IndustryProfile> = {
  "buster-keaton": {
    slug: "buster-keaton",
    name: "Buster Keaton",
    roles: ["Actor", "Director"],
    summary:
      "American actor and filmmaker of the silent era, known for deadpan comedy and daring physical stunts.",
    knownFor: [
      {
        slug: "the-general",
        reason: "The film that turned a train chase into physical comedy.",
      },
      {
        slug: "sherlock-jr",
        reason: "A projectionist steps into the film he is screening.",
      },
    ],
    collaborators: [
      {
        name: "Clyde Bruckman",
        relationship: "Co-director on The General",
        sampleCount: 1,
      },
      {
        name: "Joe Keaton",
        relationship: "Appears in Sherlock Jr.",
        sampleCount: 2,
      },
      {
        name: "Donald Crisp",
        relationship: "Co-director on The Navigator",
        sampleCount: 1,
      },
    ],
  },
  "f-w-murnau": {
    slug: "f-w-murnau",
    name: "F. W. Murnau",
    roles: ["Director"],
    summary:
      "German filmmaker associated with expressive visual design and atmospheric silent cinema.",
    knownFor: [
      { slug: "nosferatu", reason: "A vampire story drawn in shadow and place." },
      { slug: "faust", reason: "An ambitious visual bargain with the devil." },
    ],
    collaborators: [
      {
        name: "Max Schreck",
        relationship: "Starred in Nosferatu",
        sampleCount: 1,
      },
    ],
  },
};

export function findTitleBySlug(
  titles: readonly Title[],
  slug: string,
): Title | undefined {
  return titles.find((title) => slugify(title.name) === slug);
}
