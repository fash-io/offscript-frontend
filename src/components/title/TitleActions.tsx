"use client";

import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { ActionButton } from "@/components/shared/ActionButton";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

type TitleActionsProps = {
  title: Title;
  watched?: boolean;
  onToggleWatched?: () => void;
  watchedFirst?: boolean;
};

export function TitleActions({
  title,
  watched,
  onToggleWatched,
  watchedFirst = false,
}: TitleActionsProps) {
  const { titles, toggleTitleAction } = usePrototypeState();
  const slug = slugify(title.name);
  const isWatched = onToggleWatched
    ? Boolean(watched)
    : titles.watched.has(slug);

  const watchlistButton = (
    <ActionButton
      key="watchlist"
      active={titles.watchlist.has(slug)}
      aria-pressed={titles.watchlist.has(slug)}
      onClick={() => toggleTitleAction(slug, "watchlist")}
    >
      {titles.watchlist.has(slug) ? "On watchlist" : "Add to Watchlist"}
    </ActionButton>
  );
  const watchedButton = (
    <ActionButton
      key="watched"
      active={isWatched}
      aria-pressed={isWatched}
      onClick={onToggleWatched ?? (() => toggleTitleAction(slug, "watched"))}
    >
      {isWatched ? "Watched" : "Mark as Watched"}
    </ActionButton>
  );
  const likedButton = (
    <ActionButton
      key="liked"
      active={titles.liked.has(slug)}
      aria-pressed={titles.liked.has(slug)}
      onClick={() => toggleTitleAction(slug, "liked")}
    >
      {titles.liked.has(slug) ? "Liked" : "Like"}
    </ActionButton>
  );
  const dislikedButton = (
    <ActionButton
      key="disliked"
      active={titles.disliked.has(slug)}
      aria-pressed={titles.disliked.has(slug)}
      onClick={() => toggleTitleAction(slug, "disliked")}
    >
      {titles.disliked.has(slug) ? "Disliked" : "Dislike"}
    </ActionButton>
  );
  const buttons = watchedFirst
    ? [watchedButton, watchlistButton, likedButton, dislikedButton]
    : [watchlistButton, watchedButton, likedButton, dislikedButton];

  return (
    <div className="flex flex-wrap gap-2 max-md:[&>button]:text-center">
      {buttons}
    </div>
  );
}
