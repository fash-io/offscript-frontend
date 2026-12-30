"use client";

import { useMemo, useState } from "react";
import { getSeriesDiscussions } from "@/lib/data/series-discussions";
import {
  ConversationThreads,
  type Thread,
} from "@/components/title/ConversationThreads";
import { Disclosure } from "@/components/title/Disclosure";
import type { SeriesDetails, SeriesDiscussion } from "@/lib/types/series";
import { getAiredEpisodeKeys, getSeriesProgress } from "@/lib/utils/series";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";

type DiscussionScope =
  | { type: "show" }
  | { type: "season"; season: number }
  | { type: "episode"; season: number; episode: number };

type SeriesConversationsProps = {
  details: SeriesDetails;
  title: string;
  scope: DiscussionScope;
  heading?: string;
};

export function SeriesConversations({
  details,
  title,
  scope,
  heading = "What people are saying",
}: SeriesConversationsProps) {
  const { watchedEpisodes } = useSeriesProgress();
  const watched = watchedEpisodes(details.slug);
  const progress = getSeriesProgress(details, watched);
  const [hideEpisodeSpoilers, setHideEpisodeSpoilers] = useState(true);
  const [hideUnfinishedSpoilers, setHideUnfinishedSpoilers] = useState(true);
  const [userDiscussions, setUserDiscussions] = useState<
    (SeriesDiscussion & { body?: string })[]
  >([]);
  const [level, setLevel] = useState<SeriesDiscussion["level"] | "all">("show");

  const generated = useMemo(
    () => getSeriesDiscussions(details, title),
    [details, title],
  );
  // The show page can browse every level. Season and episode pages stay narrow.
  const scoped = [...userDiscussions, ...generated.discussions].filter(
    (discussion) => {
      if (scope.type === "show")
        return level === "all" || discussion.level === level;
      if (discussion.level !== scope.type || discussion.season !== scope.season)
        return false;
      return scope.type !== "episode" || discussion.episode === scope.episode;
    },
  );

  const seasonFinished = (seasonNumber: number) => {
    const aired = getAiredEpisodeKeys(details).filter(
      (key) => Number(key.split(":")[0]) === seasonNumber,
    );
    return aired.length > 0 && aired.every((key) => watched.has(key));
  };

  const contextOf = (discussion: SeriesDiscussion) =>
    discussion.level === "show"
      ? "Whole series"
      : discussion.level === "season"
        ? `Season ${discussion.season}`
        : `S${discussion.season} · E${discussion.episode}`;

  const threads: (Thread & { source: SeriesDiscussion })[] = scoped.map(
    (discussion) => ({
      id: discussion.id,
      headline: discussion.headline,
      body: "body" in discussion ? String(discussion.body ?? "") : undefined,
      username: discussion.user,
      replies: discussion.replies,
      minutesAgo: discussion.minutesAgo,
      spoiler: discussion.containsSpoilers,
      context: contextOf(discussion),
      source: discussion,
    }),
  );

  // Only spoiler-marked threads are ever covered, and only until you catch up.
  const isHidden = (thread: Thread) => {
    const { source } = thread as Thread & { source: SeriesDiscussion };
    if (source.level === "episode")
      return (
        hideEpisodeSpoilers &&
        !watched.has(`${source.season}:${source.episode}`)
      );
    if (!hideUnfinishedSpoilers) return false;
    return source.level === "show"
      ? progress.status !== "Watched"
      : !seasonFinished(source.season);
  };

  const controls = (
    <div className="mt-2">
      {scope.type === "show" && details.seasons.length > 0 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Which conversations"
        >
          {(
            [
              ["show", "Whole series"],
              ["season", "Seasons"],
              ["episode", "Episodes"],
              ["all", "Everything"],
            ] as const
          ).map(([value, label]) => (
            <button
              aria-pressed={level === value}
              className={`mono min-h-11 border px-3 ${level === value ? "border-offscript-lime text-offscript-lime" : "border-[#444]"}`}
              key={value}
              type="button"
              onClick={() => setLevel(value)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <Disclosure label="Spoiler settings">
        <label className="flex min-h-11 items-center gap-3">
          <input
            className="size-5 shrink-0"
            checked={hideEpisodeSpoilers}
            onChange={(event) => setHideEpisodeSpoilers(event.target.checked)}
            type="checkbox"
          />
          Hide episode spoilers until I’ve watched that episode
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input
            className="size-5 shrink-0"
            checked={hideUnfinishedSpoilers}
            onChange={(event) =>
              setHideUnfinishedSpoilers(event.target.checked)
            }
            type="checkbox"
          />
          Hide season and series spoilers until I’ve finished them
        </label>
      </Disclosure>
    </div>
  );

  return (
    <ConversationThreads
      about={title}
      subject={scope.type === "show" ? details.slug : undefined}
      controls={controls}
      heading={heading}
      isHidden={isHidden}
      sampleReplies={generated.sampleReplies}
      threads={threads}
      onPost={(post) =>
        setUserDiscussions((current) => [
          {
            id: `${details.slug}-user-${current.length}`,
            level: scope.type,
            season: scope.type === "show" ? 0 : scope.season,
            episode: scope.type === "episode" ? scope.episode : 0,
            headline: post.headline,
            body: post.body,
            category: "rc",
            containsSpoilers: post.spoiler,
            user: "you",
            replies: 0,
            minutesAgo: 0,
          },
          ...current,
        ])
      }
    />
  );
}
