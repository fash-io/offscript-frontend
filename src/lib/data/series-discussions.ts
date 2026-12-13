import type { SeriesDetails, SeriesDiscussion } from "@/lib/types/series";

const users = ["maro.k", "tola_3am", "yinka.reels", "dami.d", "sade.s", "ife_watches"];
const showHeadlines = [
  ["Why {show} works so well.", "hl", false],
  ["What the show borrows from its source, and what it changes.", "hl", false],
  ["Which season would you rewatch first?", "tr", false],
  ["Is the final season the weakest? Spoilers.", "tr", true],
  ["Finished the whole thing. Where do I start?", "rc", true],
  ["Newcomer here: any order advice?", "rc", false],
] as const;
const sampleReplies = [
  ["sade.s", "Same. I had to sit in silence for ten minutes.", false],
  ["dami.d", "Hard disagree, but I respect it.", false],
  ["maro.k", "This is the take I was looking for.", false],
  ["tola_3am", "Rewatching tonight to check.", false],
  ["ife_watches", "The second half changes how the first half feels.", true],
  ["yinka.reels", "Nobody in my house agrees with me, so thank you.", false],
] as const;

export function getSeriesDiscussions(details: SeriesDetails, title: string) {
  const discussions: SeriesDiscussion[] = [];
  let id = 0;
  const add = (
    level: SeriesDiscussion["level"],
    season: number,
    episode: number,
    headline: string,
    category: SeriesDiscussion["category"],
    containsSpoilers: boolean,
  ) => {
    id += 1;
    discussions.push({
      id: `${details.slug}-c${id}`,
      level,
      season,
      episode,
      headline,
      category,
      containsSpoilers,
      user: users[(id * 5) % users.length],
      replies: 20 + ((id * 47) % 320),
      minutesAgo: category === "rc"
        ? 5 + ((id * 31) % 400)
        : category === "tr"
          ? 60 + ((id * 23) % 600)
          : 800 + ((id * 37) % 1400),
    });
  };

  showHeadlines.forEach(([headline, category, spoiler]) => {
    add("show", 0, 0, headline.replace("{show}", title), category, spoiler);
  });
  details.seasons.forEach((season, seasonIndex) => {
    const seasonNumber = seasonIndex + 1;
    add("season", seasonNumber, 0, `Season ${seasonNumber}, ranked honestly.`, "hl", false);
    add("season", seasonNumber, 0, `The best scene of season ${seasonNumber}. Spoilers.`, "tr", true);
    add("season", seasonNumber, 0, `Season ${seasonNumber}: a rewatch diary.`, "rc", false);
    season.episodes.forEach((item, episodeIndex) => {
      const episodeNumber = episodeIndex + 1;
      add("episode", seasonNumber, episodeNumber, `The ending of “${item.title}”, and why it works.`, "hl", true);
      add("episode", seasonNumber, episodeNumber, `Which moment from “${item.title}” are you still thinking about?`, "tr", true);
      add("episode", seasonNumber, episodeNumber, `Quick reactions to “${item.title}”.`, "rc", true);
    });
  });

  return { discussions, sampleReplies };
}

export function formatDiscussionAge(minutes: number) {
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}
