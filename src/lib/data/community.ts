import type { FilmCollection, CommunityPerson, SocialConversation } from "@/lib/types/social";

export const YOUR_WATCHED_TITLES = [
  "nosferatu",
  "metropolis",
  "the-kid",
  "a-trip-to-the-moon",
  "safety-last",
  "the-cabinet-of-dr-caligari",
];

export const communityPeople: CommunityPerson[] = [
  {
    username: "maro.k",
    name: "Maro Kalu",
    hue: 30,
    watched: ["the-kid", "nosferatu", "metropolis", "the-passion-of-joan-of-arc", "the-general"],
    recommends: ["sherlock-jr", "nanook-of-the-north", "carnival-of-souls", "metropolis", "d-o-a"],
    genres: ["Thriller", "Slow cinema"],
    bio: "Watches things twice and argues about the ending once.",
  },
  {
    username: "tola_3am",
    name: "Tola Adeyemi",
    hue: 190,
    watched: ["the-phantom-of-the-opera", "the-gold-rush", "safety-last", "the-kid"],
    recommends: ["d-o-a", "carnival-of-souls", "the-cabinet-of-dr-caligari"],
    genres: ["Comedy", "Silent Cinema"],
    bio: "Comfort rewatches. Cold takes.",
  },
  {
    username: "yinka.reels",
    name: "Yinka Bello",
    hue: 300,
    watched: ["the-passion-of-joan-of-arc", "sherlock-jr", "carnival-of-souls", "nosferatu"],
    recommends: ["the-little-shop-of-horrors", "plan-9-from-outer-space", "metropolis"],
    genres: ["Horror", "Documentary"],
    bio: "Will recommend a documentary at a party.",
  },
  {
    username: "sade.s",
    name: "Sade Shittu",
    hue: 340,
    watched: ["nosferatu", "metropolis", "the-kid", "the-general", "battleship-potemkin"],
    recommends: ["the-cabinet-of-dr-caligari", "faust", "charade", "d-o-a"],
    genres: ["Mystery", "Romance"],
    bio: "Rewatches the first episode last.",
  },
  {
    username: "dami.d",
    name: "Dami Dosunmu",
    hue: 120,
    watched: ["safety-last", "the-kid", "the-passion-of-joan-of-arc", "carnival-of-souls"],
    recommends: ["the-general", "the-last-man-on-earth", "charade"],
    genres: ["Crime", "Drama"],
    bio: "Long road trips, longer films.",
  },
  {
    username: "ife_watches",
    name: "Ife Alabi",
    hue: 60,
    watched: ["the-cabinet-of-dr-caligari", "detour", "d-o-a", "the-little-shop-of-horrors"],
    recommends: ["d-o-a", "carnival-of-souls", "the-gold-rush"],
    genres: ["Fantasy", "Documentary"],
    bio: "Always one season behind on purpose.",
  },
];

export const socialConversations: SocialConversation[] = [
  { id: "kid-ending", headline: "The Kid still has the best last scene in cinema.", titleSlug: "the-kid", username: "maro.k", replies: 212, minutesAgo: 14, category: "general" },
  { id: "phantom-tragic", headline: "Is Phantom of the Opera more tragic than scary?", titleSlug: "the-phantom-of-the-opera", username: "tola_3am", replies: 87, minutesAgo: 60, category: "general" },
  { id: "nosferatu-opinion", headline: "Unpopular opinion: Nosferatu is still scarier than the remakes.", titleSlug: "nosferatu", username: "yinka.reels", replies: 340, minutesAgo: 180, category: "general" },
  { id: "metropolis-current", headline: "Nobody warned me Metropolis would feel this current.", titleSlug: "metropolis", username: "dami.d", replies: 58, minutesAgo: 300, category: "general" },
  { id: "general-stunts", headline: "Keaton did his own stunts. Watch The General again.", titleSlug: "the-general", username: "sade.s", replies: 164, minutesAgo: 25, category: "people" },
  { id: "joan-face", headline: "Why does nobody talk about Falconetti’s face in Joan of Arc?", titleSlug: "the-passion-of-joan-of-arc", username: "maro.k", replies: 41, minutesAgo: 420, category: "people" },
  { id: "safety-clock", headline: "Safety Last!: how did they film the clock scene?", titleSlug: "safety-last", username: "tola_3am", replies: 129, minutesAgo: 95, category: "general" },
  { id: "silent-film", headline: "Which silent film did you finish in one sitting this year?", titleSlug: "nanook-of-the-north", username: "ife_watches", replies: 129, minutesAgo: 1500, category: "general" },
  { id: "carnival-audience", headline: "Carnival of Souls deserved a bigger audience. Fight me.", titleSlug: "carnival-of-souls", username: "yinka.reels", replies: 73, minutesAgo: 600, category: "general" },
  { id: "night-scene", headline: "Night of the Living Dead: the final scene, explained badly by me.", titleSlug: "night-of-the-living-dead", username: "sade.s", replies: 96, minutesAgo: 35, category: "general" },
];

export const filmCollections: FilmCollection[] = [
  { title: "Rainy-day slow cinema", username: "maro.k", titleSlugs: ["the-kid", "nosferatu", "sherlock-jr", "detour"] },
  { title: "Films that end too early", username: "sade.s", titleSlugs: ["charade", "night-of-the-living-dead", "d-o-a", "the-passion-of-joan-of-arc"] },
  { title: "Sitcoms to fall asleep to", username: "tola_3am", titleSlugs: ["the-phantom-of-the-opera", "the-gold-rush", "d-o-a"] },
];
