import { getSeriesDiscussions } from "@/lib/data/series-discussions";
import { series } from "@/lib/data/series";
import { socialConversations } from "@/lib/data/community";
import { getSeriesBySlug } from "@/lib/utils/series";
import type { SocialConversation } from "@/lib/types/social";

const seriesConversations: SocialConversation[] = series.filter((details) => !details.catalogueOnly).flatMap((details) => {
  const entry = getSeriesBySlug(details.slug);
  if (!entry) {
    throw new Error(`Missing catalogue title for series "${details.slug}".`);
  }

  return getSeriesDiscussions(details, entry.title.name).discussions.map(
    (discussion) => ({
      id: discussion.id,
      headline: discussion.headline,
      titleSlug: details.slug,
      username: discussion.user,
      replies: discussion.replies,
      minutesAgo: discussion.minutesAgo,
      category:
        discussion.level === "season" || discussion.level === "episode"
          ? discussion.level
          : "general",
      spoiler: discussion.containsSpoilers,
      scope:
        discussion.level === "episode"
          ? `Season ${discussion.season}, episode ${discussion.episode}`
          : discussion.level === "season"
            ? `Season ${discussion.season}`
            : undefined,
    }),
  );
});

export const allConversations: SocialConversation[] = [
  ...socialConversations,
  ...seriesConversations,
];
