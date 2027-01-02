import { getFilmCast } from "@/lib/data/film-cast";
import { titleGenres } from "@/lib/data/genres";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import tmdbTvCredits from "@/lib/data/tmdb-tv-credits.json";
import { slugify } from "@/lib/utils/slug";

export type Format = "Movie" | "TV show" | "Documentary" | "Music video" | "Live programme";
export type Credit = {
  name: string; year: number; end?: number; format: Format;
  /** Profession → character or credit. */
  roles: Record<string, string>;
  genres: string[]; with: string[];
  /** Seasons and episodes this person appears in, from TMDB. Never the show's totals. */
  seasons?: number; episodes?: number; ongoing?: boolean; wiki?: string;
};
type TvCredit = { character?: string; episodes?: number; seasons?: number; firstYear?: number; lastYear?: number; ongoing?: boolean };
export type ProfileExtra = {
  primary?: string; bio?: string; born?: string; birthplace?: string; active?: string;
  knownFor?: string[]; credits?: Credit[];
  upcoming?: { name: string; detail: string; source: string; url: string }[];
  awards?: { result: "Won" | "Nominated"; name: string; work: string; year: number }[];
  press?: { headline: string; source: string; date: string; url: string }[];
};

const c = (name: string, year: number, format: Format, roles: Record<string, string>, genres: string, costars = "", more: Partial<Credit> = {}): Credit =>
  ({ name, year, format, roles, genres: genres.split(",").filter(Boolean), with: costars.split(",").filter(Boolean), ...more });
const A = (role: string) => ({ Actor: role });
const AP = (role: string) => ({ Actor: role, Producer: "Producer" });

export const profileExtras: Record<string, ProfileExtra> = {
  "buster-keaton": { primary: "Actor", born: "4 October 1895", birthplace: "Piqua, Kansas, US", active: "1899–1966" },
  "f-w-murnau": { primary: "Director", born: "28 December 1888", birthplace: "Bielefeld, Germany", active: "1919–1931" },
  "benedict-cumberbatch": {
    primary: "Actor", born: "19 July 1976", birthplace: "London, England", active: "2000–present",
    bio: "English actor and producer whose work moves between television, film and theatre, including Sherlock, The Imitation Game and the Marvel films.",
    knownFor: ["Sherlock", "The Imitation Game", "The Power of the Dog", "Doctor Strange"],
    credits: [
      c("Spider-Man: Brand New Day", 2026, "Movie", A("Doctor Strange"), "Adventure"),
      c("The Roses", 2025, "Movie", AP("Theo Rose"), "Comedy,Drama", "Olivia Colman"),
      c("The Thing with Feathers", 2025, "Movie", AP("Dad"), "Drama"),
      c("Eric", 2024, "TV show", A("Vincent Anderson"), "Drama,Thriller", ""),
      c("The Power of the Dog", 2021, "Movie", A("Phil Burbank"), "Drama", "Kirsten Dunst"),
      c("Spider-Man: No Way Home", 2021, "Movie", A("Doctor Strange"), "Adventure", "Tom Holland,Benedict Wong"),
      c("The Electrical Life of Louis Wain", 2021, "Movie", AP("Louis Wain"), "Drama", "Claire Foy"),
      c("The Courier", 2020, "Movie", AP("Greville Wynne"), "Thriller,Drama"),
      c("1917", 2019, "Movie", A("Colonel Mackenzie"), "Drama"),
      c("Avengers: Endgame", 2019, "Movie", A("Doctor Strange"), "Adventure", "Benedict Wong,Tom Holland"),
      c("Avengers: Infinity War", 2018, "Movie", A("Doctor Strange"), "Adventure", "Benedict Wong,Tom Holland"),
      c("Patrick Melrose", 2018, "TV show", AP("Patrick Melrose"), "Drama", "", { wiki: "Patrick Melrose (TV series)" }),
      c("Doctor Strange", 2016, "Movie", A("Doctor Strange"), "Fantasy,Adventure", "Benedict Wong", { wiki: "Doctor Strange (2016 film)" }),
      c("National Theatre Live: Hamlet", 2015, "Live programme", A("Hamlet"), "Drama"),
      c("The Imitation Game", 2014, "Movie", A("Alan Turing"), "Drama,Thriller", "Keira Knightley"),
      c("12 Years a Slave", 2013, "Movie", A("William Ford"), "Drama"),
      c("Star Trek Into Darkness", 2013, "Movie", A("Khan"), "Science Fiction"),
      c("Jerusalem", 2013, "Documentary", { Narrator: "Narrator" }, "Documentary"),
      c("Parade’s End", 2012, "TV show", A("Christopher Tietjens"), "Drama", ""),
      c("National Theatre Live: Frankenstein", 2011, "Live programme", A("The Creature / Victor Frankenstein"), "Drama,Horror", "Jonny Lee Miller"),
      c("War Horse", 2011, "Movie", A("Major Jamie Stewart"), "Drama"),
      c("Tinker Tailor Soldier Spy", 2011, "Movie", A("Peter Guillam"), "Thriller,Mystery"),
      c("Sherlock", 2010, "TV show", A("Sherlock Holmes"), "Crime,Mystery", "Martin Freeman,Mark Gatiss", { end: 2017, wiki: "Sherlock (TV series)" }),
      c("Atonement", 2007, "Movie", A("Paul Marshall"), "Drama,Romance", "Keira Knightley"),
    ],
    upcoming: [
      { name: "Blood on Snow", detail: "2027, UK cinemas", source: "AOL", url: "https://www.aol.com/articles/benedict-cumberbatchs-exceptional-crime-thriller-163200916.html" },
      { name: "Avengers: Secret Wars", detail: "17 December 2027", source: "Pinkvilla", url: "https://www.pinkvilla.com/entertainment/hollywood/benedict-cumberbatch-breaks-silence-on-doctor-stranges-role-in-avengers-doomsday-as-marvel-unveils-upcoming-mcu-releases-1396714" },
    ],
    awards: [
      { result: "Won", name: "Primetime Emmy, Lead Actor in a Miniseries or Movie", work: "Sherlock: His Last Vow", year: 2014 },
      { result: "Won", name: "Olivier Award, Best Actor", work: "Frankenstein", year: 2012 },
      { result: "Nominated", name: "Academy Award, Best Actor", work: "The Power of the Dog", year: 2022 },
      { result: "Nominated", name: "Academy Award, Best Actor", work: "The Imitation Game", year: 2015 },
    ],
    press: [
      { headline: "Doctor Strange’s place in the next Marvel films", source: "RTÉ", date: "23 January 2025", url: "https://www.rte.ie/entertainment/2025/0123/1492416-cumberbatch-reveals-doctor-strange-is-on-hiatus" },
    ],
  },
};

function catalogueCredits(name: string): Credit[] {
  return titles.flatMap((title) => {
    const slug = slugify(title.name);
    const show = series.find((item) => item.slug === slug);
    if (show?.placeholder) return [];
    const cast = show ? show.cast : getFilmCast(title);
    const directors = show ? show.seasons.flatMap((s) => s.episodes.map((e) => e.director)) : title.director.split(" & ");
    const writers = show ? show.seasons.flatMap((s) => s.episodes.flatMap((e) => e.writers)) : [];
    const roles: Record<string, string> = {};
    const character = cast.find((member) => member.name === name)?.character;
    if (character) roles.Actor = character;
    if (directors.includes(name)) roles.Director = "Director";
    if (writers.includes(name)) roles.Writer = "Writer";
    if (show?.creators.includes(name)) roles.Creator = "Creator";
    if (!Object.keys(roles).length) return [];
    const costars = [...new Set([...cast.map((member) => member.name), ...(show ? show.creators : directors)])];
    return [{
      name: title.name, year: title.year, format: show ? "TV show" : titleGenres[slug]?.includes("Documentary") ? "Documentary" : "Movie",
      roles, genres: titleGenres[slug] ?? [], with: costars.filter((other) => other !== name),
      wiki: title.wikiTitle,
    } satisfies Credit];
  });
}

export function getIndustryProfile(name: string) {
  const extra = profileExtras[slugify(name)] ?? {};
  const tv: Record<string, TvCredit> = (tmdbTvCredits as Record<string, Record<string, TvCredit>>)[slugify(name)] ?? {};
  const credits = (extra.credits ?? catalogueCredits(name)).map((credit): Credit => {
    const match = credit.format === "TV show" ? tv[credit.name] : undefined;
    if (!match) return credit;
    return {
      ...credit, episodes: match.episodes, seasons: match.seasons,
      year: match.firstYear ?? credit.year, end: match.lastYear ?? credit.end, ongoing: match.ongoing,
      roles: match.character ? { ...credit.roles, Actor: match.character } : credit.roles,
    };
  }).sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
  const tally = (values: string[]) =>
    [...values.reduce((map, value) => map.set(value, (map.get(value) ?? 0) + 1), new Map<string, number>())]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const professions = tally(credits.flatMap((credit) => Object.keys(credit.roles))).map(([role]) => role);
  const primary = extra.primary && professions.includes(extra.primary) ? extra.primary : professions[0];
  const picked = (extra.knownFor ?? []).flatMap((title) => credits.filter((credit) => credit.name === title));
  return {
    ...extra, credits, professions, primary,
    knownFor: (picked.length ? picked : credits).slice(0, 4),
    collaborators: tally(credits.flatMap((credit) => credit.with)).slice(0, 5),
    genres: tally(credits.flatMap((credit) => credit.genres)).slice(0, 6),
  };
}
