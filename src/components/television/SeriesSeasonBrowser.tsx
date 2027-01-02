"use client";

import Link from "next/link";
import { useState } from "react";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { LeadText } from "@/components/shared/LeadText";
import { SeriesProgressBar } from "@/components/television/SeriesProgressBar";
import { SeriesReactionCompact } from "@/components/television/SeriesReactionCompact";
import { routes } from "@/lib/constants/routes";
import type { SeriesDetails } from "@/lib/types/series";
import { getSeasonProgress, isSeriesEpisodeAired } from "@/lib/utils/series";

export function SeriesSeasonBrowser({
  details,
  watched,
}: {
  details: SeriesDetails;
  watched: ReadonlySet<string>;
}) {
  const [selectedSeason, setSelectedSeason] = useState(1);

  return (
    <section className="min-w-0">
      <DisplayText as="h2" className="text-[clamp(30px,5.2vw,90px)]">
        Seasons
      </DisplayText>
      <div
        className="my-4 mb-7 flex flex-wrap gap-[clamp(14px,3vw,36px)] max-md:gap-x-[18px] max-md:gap-y-3"
        role="tablist"
        aria-label="Choose a season"
      >
        {details.seasons.map((_, index) => (
          <button
            className={`text-[clamp(56px,9vw,120px)] font-display font-black leading-[.9] transition-colors [font-stretch:62%] max-md:text-[clamp(48px,16vw,72px)] ${selectedSeason === index + 1 ? "text-offscript-text after:mt-1.5 after:block after:h-1 after:bg-offscript-lime after:content-['']" : "text-[#555] hover:text-offscript-muted"}`}
            type="button"
            role="tab"
            aria-label={`Season ${index + 1}`}
            aria-selected={selectedSeason === index + 1}
            key={index}
            onClick={() => setSelectedSeason(index + 1)}
          >
            {index + 1}
          </button>
        ))}
      </div>
      {selectedSeason > 0 && (
        <SeasonPreview
          details={details}
          seasonNumber={selectedSeason}
          season={details.seasons[selectedSeason - 1]}
          watched={watched}
        />
      )}
    </section>
  );
}

function SeasonPreview({
  details,
  seasonNumber,
  season,
  watched,
}: {
  details: SeriesDetails;
  seasonNumber: number;
  season: SeriesDetails["seasons"][number];
  watched: ReadonlySet<string>;
}) {
  const { toggleSeason } = useSeriesProgress();
  const progress = getSeasonProgress(details, watched, seasonNumber);
  return (
    <>
      <div className="mb-7 grid grid-cols-2 gap-x-12 gap-y-6 max-md:grid-cols-1">
        <div>
          <p className="mono">
            Season {seasonNumber} · {season.year} · {season.episodes.length}{" "}
            episodes
          </p>
          <LeadText>{season.synopsis}</LeadText>
          <p className="mono mb-2">
            {progress.status} · {progress.watched} of {progress.total} aired
            watched
          </p>
          <SeriesProgressBar
            watched={progress.watched}
            total={progress.total}
          />
          <div className="my-4 flex flex-wrap gap-4">
            <ActionButton
              type="button"
              onClick={() => toggleSeason(details, seasonNumber)}
            >
              {progress.status === "Watched"
                ? "Unmark season"
                : "Mark season watched"}
            </ActionButton>
            <Link
              className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold no-underline"
              href={`${routes.season(details.slug, seasonNumber)}#discussions`}
            >
              Season discussions
            </Link>
            <Link
              className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold no-underline"
              href={routes.season(details.slug, seasonNumber)}
            >
              Open season page
            </Link>
          </div>
        </div>
        <div>
          <SeriesReactionCompact
            reactionKey={`${details.slug}-s${seasonNumber}`}
            label={`Season ${seasonNumber} reaction`}
          />
        </div>
      </div>
      <EpisodeList
        details={details}
        seasonNumber={seasonNumber}
        season={season}
      />
    </>
  );
}

export function EpisodeList({
  details,
  seasonNumber,
  season,
}: {
  details: SeriesDetails;
  seasonNumber: number;
  season: SeriesDetails["seasons"][number];
}) {
  const { watchedEpisodes, toggleEpisode } = useSeriesProgress();
  const watched = watchedEpisodes(details.slug);
  return (
    <div>
      {season.episodes.map((episode, index) => {
        const episodeNumber = index + 1;
        const aired = isSeriesEpisodeAired(episode.airDate);
        const isWatched = watched.has(`${seasonNumber}:${episodeNumber}`);
        return (
          <div
            className="ml-[var(--o,0)] grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 border-t border-[#333] py-4 max-md:grid-cols-[44px_minmax(0,1fr)]"
            key={episode.title}
          >
            <span
              className={`font-display text-[52px] font-black leading-none [font-stretch:62%] max-md:text-[38px] ${isWatched ? "text-offscript-lime" : "text-[#555]"}`}
            >
              {episodeNumber}
            </span>
            <div>
              <Link
                className="mb-1 block break-words text-left text-[clamp(18px,2.2vw,26px)] font-semibold"
                href={routes.episode(details.slug, seasonNumber, episodeNumber)}
              >
                {episode.title}
              </Link>
              {aired && episode.synopsis && (
                <p className="m-0 mb-1 line-clamp-2 max-w-[62ch] text-sm text-offscript-muted">
                  {episode.synopsis}
                </p>
              )}
              <span className="mono">
                {new Intl.DateTimeFormat("en", {
                  dateStyle: "medium",
                  timeZone: "UTC",
                }).format(new Date(`${episode.airDate}T00:00:00Z`))}
                {" · "}
                {details.runtime}
                {aired ? "" : " · Upcoming"}
              </span>
            </div>
            <ActionButton
              active={isWatched}
              className="max-md:col-start-2 max-md:justify-self-start"
              type="button"
              disabled={!aired}
              aria-pressed={isWatched}
              onClick={() =>
                toggleEpisode(details.slug, seasonNumber, episodeNumber)
              }
            >
              {!aired
                ? "Not aired yet"
                : isWatched
                  ? "Watched"
                  : "Mark watched"}
            </ActionButton>
          </div>
        );
      })}
    </div>
  );
}
