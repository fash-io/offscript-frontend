export const routes = {
  home: "/",
  appHome: "/home",
  conversations: "/conversations",
  people: "/people",
  search: "/search",
  library: "/library",
  notifications: "/notifications",
  settings: "/settings",
  features: "/features",
  film: (slug: string) => `/film/${slug}`,
  series: (slug: string) => `/series/${slug}`,
  season: (slug: string, season: number) => `/series/${slug}/season/${season}`,
  episode: (slug: string, season: number, episode: number) =>
    `/series/${slug}/season/${season}/episode/${episode}`,
  discovery: "/explore",
  profile: "/profile",
} as const;
