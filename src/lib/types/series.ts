export type SeriesEpisode = {
  title: string;
  airDate: string;
  director: string;
  writers: string[];
  synopsis: string;
};

export type SeriesSeason = {
  year: number;
  synopsis: string;
  episodes: SeriesEpisode[];
};

export type SeriesCastMember = {
  name: string;
  character: string;
};

export type SeriesFact = {
  label: string;
  value: string;
};

export type SeriesDetails = {
  slug: string;
  run: string;
  status: "Ended" | "Ongoing";
  runtime: string;
  primaryGenre: string;
  creators: string[];
  genres: string[];
  synopsis: string;
  extendedSynopsis: string;
  cast: SeriesCastMember[];
  music: string[];
  facts: SeriesFact[];
  seasons: SeriesSeason[];
  note?: string;
  placeholder?: boolean;
  /** Listed without an episode guide or sample threads yet. */
  catalogueOnly?: boolean;
};

export type SeriesDiscussion = {
  id: string;
  level: "show" | "season" | "episode";
  season: number;
  episode: number;
  headline: string;
  category: "hl" | "tr" | "rc";
  containsSpoilers: boolean;
  user: string;
  replies: number;
  minutesAgo: number;
};
