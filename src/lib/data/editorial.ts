import type { FilmCollection } from "@/lib/types/social";

export type EditorialFeature = {
  slug: string;
  category: string;
  title: string;
  intro: string;
  body: string;
  titleSlugs: string[];
  username?: string;
};

export const editorialFeatures: EditorialFeature[] = [
  {
    slug: "slowburn",
    category: "OFFSCRIPT Editorial",
    title: "The Art of the Slow Burn",
    intro: "Some films refuse to hurry. These ones earn every minute.",
    body:
      "A slow burn is a promise: nothing explodes yet, but everything is already wrong. We picked five stories that build dread, longing or tension through patience rather than plot, from a century-old vampire to a 21st-century detective.",
    titleSlugs: [
      "the-passion-of-joan-of-arc",
      "faust",
      "carnival-of-souls",
      "nosferatu",
      "sherlock",
    ],
  },
  {
    slug: "silence",
    category: "OFFSCRIPT Editorial",
    title: "Movies That Make Silence Feel Loud",
    intro: "No dialogue. Plenty to say.",
    body:
      "Before synchronised sound, directors had faces, gestures and light. These films show how much a story can say when nobody speaks, and why silence can be the loudest choice on screen.",
    titleSlugs: [
      "nosferatu",
      "metropolis",
      "the-general",
      "sherlock-jr",
      "the-passion-of-joan-of-arc",
    ],
  },
  {
    slug: "comingofage",
    category: "Community Feature",
    title: "A Different Kind of Coming-of-Age Story",
    intro: "Growing up looks different when the film is a hundred years old.",
    body:
      "Tola picked four stories about learning who you are, where nobody has a smartphone and nobody has time to explain. Selected by OFFSCRIPT for wider visibility. Written and chosen by a member, not by OFFSCRIPT.",
    titleSlugs: [
      "the-kid",
      "safety-last",
      "the-little-shop-of-horrors",
      "sherlock-jr",
    ],
    username: "tola_3am",
  },
  {
    slug: "noir-for-people-who-think-they-hate-noir",
    category: "Community Feature",
    title: "Noir for People Who Think They Hate Noir",
    intro: "Short, sharp, and surprisingly funny in places.",
    body:
      "Maro made a starter pack for noir sceptics: tight runtimes, snappy dialogue and endings that bite. Selected by OFFSCRIPT for wider visibility. Written and chosen by a member, not by OFFSCRIPT.",
    titleSlugs: ["detour", "d-o-a", "his-girl-friday", "charade"],
    username: "maro.k",
  },
];

export const editorialCollections: FilmCollection[] = [
  {
    title: "The Slow Burn Shelf",
    username: "OFFSCRIPT Editorial",
    description: "Films that refuse to hurry, picked by the editorial team.",
    editorial: true,
    titleSlugs: [
      "the-passion-of-joan-of-arc",
      "faust",
      "carnival-of-souls",
      "nosferatu",
      "the-cabinet-of-dr-caligari",
    ],
  },
  {
    title: "Quiet Films, Loud Feelings",
    username: "OFFSCRIPT Editorial",
    description: "Silent films that say more than most talkies.",
    editorial: true,
    titleSlugs: [
      "nosferatu",
      "metropolis",
      "the-general",
      "sherlock-jr",
      "the-passion-of-joan-of-arc",
    ],
  },
  {
    title: "Whodunnit, Across Formats",
    username: "OFFSCRIPT Editorial",
    description: "Mysteries from the small screen and the big one.",
    editorial: true,
    titleSlugs: ["sherlock", "d-o-a", "detour", "his-girl-friday", "the-cabinet-of-dr-caligari"],
  },
];
