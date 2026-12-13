import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import { SERIES_AS_OF_DATE } from "@/lib/constants/series";
import type { SeriesDetails } from "@/lib/types/series";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

export function getSeriesBySlug(slug: string) {
  const details = series.find((item) => item.slug === slug);
  const title = titles.find((item) => item.kind === "Series" && slugify(item.name) === slug);
  return details && title ? { details, title } : undefined;
}

export function getSeriesByTitle(title: Title) {
  return series.find((item) => item.slug === slugify(title.name));
}

export function getAiredEpisodeKeys(details: SeriesDetails) {
  return details.seasons.flatMap((season, seasonIndex) =>
    season.episodes.flatMap((episode, episodeIndex) =>
      isSeriesEpisodeAired(episode.airDate)
        ? [`${seasonIndex + 1}:${episodeIndex + 1}`]
        : [],
    ),
  );
}

export function isSeriesEpisodeAired(airDate: string) {
  const asOf = Date.parse(`${SERIES_AS_OF_DATE}T23:59:59`);
  return Date.parse(`${airDate}T00:00:00`) <= asOf;
}

export function getSeriesProgress(details: SeriesDetails, watched: ReadonlySet<string>) {
  const aired = getAiredEpisodeKeys(details);
  const watchedCount = aired.filter((key) => watched.has(key)).length;
  return {
    watched: watchedCount,
    total: aired.length,
    status: watchedCount === 0 ? "Not started" : watchedCount === aired.length ? "Watched" : "In progress",
  } as const;
}

export function getSeasonProgress(details: SeriesDetails, watched: ReadonlySet<string>, seasonNumber: number) {
  const aired = getAiredEpisodeKeys(details).filter((key) => Number(key.split(":")[0]) === seasonNumber);
  const watchedCount = aired.filter((key) => watched.has(key)).length;
  return {
    watched: watchedCount,
    total: aired.length,
    status: watchedCount === 0 ? "Not started" : watchedCount === aired.length ? "Watched" : "In progress",
  } as const;
}

export function getReactionSummary(key: string) {
  const fixed: Record<string, readonly [number, number]> = {
    sherlock: [92, 1840],
    "sherlock-s1": [94, 1210],
    "sherlock-s2": [96, 1105],
    "sherlock-s3": [83, 980],
    "sherlock-s4": [71, 905],
  };
  const preset = fixed[key];
  let percentage: number;
  let total: number;
  if (preset) {
    [percentage, total] = preset;
  } else {
    let hash = 0;
    for (const character of key) hash = (hash * 31 + character.charCodeAt(0)) % 997;
    percentage = 68 + (hash % 29);
    total = 150 + (hash % 380);
  }
  const liked = Math.round(total * percentage / 100);
  return { liked, disliked: total - liked, total, percentage: Math.round(liked / total * 100) };
}
