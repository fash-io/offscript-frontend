import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import type { Post } from "@/components/publish/Publishing";
import { series } from "@/lib/data/series";
import { getAiredEpisodeKeys } from "@/lib/utils/series";

/** Whether a spoiler post stays covered, given what the member has watched. */
export function useCovered() {
  const { titles } = usePrototypeState();
  const { watchedEpisodes } = useSeriesProgress();

  return (post: Pick<Post, "subject" | "spoiler" | "at">) => {
    if (!post.spoiler) return false;
    const show = series.find((item) => item.slug === post.subject);
    if (!show) return !titles.watched.has(post.subject);
    const watched = watchedEpisodes(show.slug);
    const { season, episode } = post.at ?? {};
    if (season && episode) return !watched.has(`${season}:${episode}`);
    const needed = getAiredEpisodeKeys(show).filter((key) => !season || key.startsWith(`${season}:`));
    return needed.length === 0 || !needed.every((key) => watched.has(key));
  };
}
