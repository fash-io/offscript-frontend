export type CommunityPerson = {
  username: string;
  name: string;
  hue: number;
  watched: string[];
  recommends: string[];
  genres: string[];
  bio: string;
};

export type SocialConversation = {
  id: string;
  headline: string;
  titleSlug: string;
  username: string;
  replies: number;
  minutesAgo: number;
  category: "general" | "people" | "season" | "episode";
  spoiler?: boolean;
  /** e.g. “Season 3, episode 2”, for series discussions. */
  scope?: string;
};

export type FilmCollection = {
  title: string;
  username: string;
  titleSlugs: string[];
  description?: string;
  editorial?: boolean;
};
