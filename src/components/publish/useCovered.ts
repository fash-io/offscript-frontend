import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import type { Post } from "@/components/publish/Publishing";
import { series } from "@/lib/data/series";
import { titleSlugsFor } from "@/lib/data/subjects";
import { getAiredEpisodeKeys } from "@/lib/utils/series";

/** Whether a spoiler post stays covered, given what the member has watched. */
export function useCovered() {
  const { titles } = usePrototypeState();
  const { watchedEpisodes } = useSeriesProgress();

  return (post: Pick<Post, "primary" | "focus" | "spoiler" | "at">) => {
    if (!post.spoiler) return false;
    // Covered until every title it touches has been watched; with no title, always covered.
    const slugs = titleSlugsFor([post.primary, ...(post.focus ?? [])]);
    if (slugs.length === 0) return true;
    return slugs.some((slug) => {
      const show = series.find((item) => item.slug === slug);
      if (!show) return !titles.watched.has(slug);
      const watched = watchedEpisodes(show.slug);
      const { season, episode } = (post.primary === `series:${slug}` ? post.at : undefined) ?? {};
      if (season && episode) return !watched.has(`${season}:${episode}`);
      const needed = getAiredEpisodeKeys(show).filter((key) => !season || key.startsWith(`${season}:`));
      return needed.length === 0 || !needed.every((key) => watched.has(key));
    });
  };
}
