import { getFilmCast } from "@/lib/data/film-cast";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

type IndustryPersonRecord = {
  name: string;
  roles: Set<string>;
  credits: Set<string>;
  titleSlugs: Set<string>;
};

const industry = new Map<string, IndustryPersonRecord>();

function addCredit(name: string, role: string, credit: string, titleSlug = credit) {
  const person = industry.get(name) ?? {
    name,
    roles: new Set<string>(),
    credits: new Set<string>(),
    titleSlugs: new Set<string>(),
  };
  person.roles.add(role);
  person.credits.add(credit);
  person.titleSlugs.add(titleSlug);
  industry.set(name, person);
}

for (const title of titles.filter((item) => item.kind === "Film")) {
  const titleSlug = slugify(title.name);
  for (const name of title.director.split(" & ")) {
    addCredit(name, "Director", titleSlug);
  }
  for (const credit of getFilmCast(title)) {
    addCredit(credit.name, "Actor", titleSlug);
  }
}

for (const show of series.filter((item) => !item.placeholder)) {
  for (const creator of show.creators) {
    addCredit(creator, "Creator", show.slug);
    addCredit(creator, "Producer", show.slug);
  }
  for (const castMember of show.cast) {
    addCredit(castMember.name, "Actor", show.slug);
  }
  show.seasons.forEach((season, seasonIndex) => {
    season.episodes.forEach((episode, episodeIndex) => {
      const credit = `${show.slug}-${seasonIndex + 1}-${episodeIndex + 1}`;
      addCredit(episode.director, "Director", credit, show.slug);
      episode.writers.forEach((writer) => addCredit(writer, "Writer", credit, show.slug));
    });
  });
}

export const industryPeople = [...industry.values()]
  .map(({ name, roles, credits, titleSlugs }) => ({
    name,
    roles: [...roles],
    count: credits.size,
    credits: [...credits],
    titleSlugs: [...titleSlugs],
  }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
