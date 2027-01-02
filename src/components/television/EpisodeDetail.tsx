"use client";

import Link from "next/link";
import { ActionButton } from "@/components/shared/ActionButton";
import { LeadText } from "@/components/shared/LeadText";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import { SeriesConversations } from "@/components/television/SeriesConversations";
import { SeriesHero } from "@/components/television/SeriesHero";
import { SeriesPageBar } from "@/components/television/SeriesPageBar";
import { SeriesReaction } from "@/components/television/SeriesReaction";
import { routes } from "@/lib/constants/routes";
import type { SeriesDetails } from "@/lib/types/series";
import type { Title } from "@/lib/types/title";
import { getSeasonProgress, isSeriesEpisodeAired } from "@/lib/utils/series";

type EpisodeDetailProps = {
  title: Title;
  details: SeriesDetails;
  seasonNumber: number;
  episodeNumber: number;
};

export function EpisodeDetail({
  title,
  details,
  seasonNumber,
  episodeNumber,
}: EpisodeDetailProps) {
  const { watchedEpisodes, toggleEpisode } = useSeriesProgress();
  const watched = watchedEpisodes(details.slug);
  const season = details.seasons[seasonNumber - 1];
  const seasonProgress = getSeasonProgress(details, watched, seasonNumber);
  const episode = season.episodes[episodeNumber - 1];
  const aired = isSeriesEpisodeAired(episode.airDate);
  const isWatched = watched.has(`${seasonNumber}:${episodeNumber}`);
  const allEpisodes = details.seasons.flatMap((item, seasonIndex) =>
    item.episodes.map((itemEpisode, episodeIndex) => ({
      season: seasonIndex + 1,
      episode: episodeIndex + 1,
      title: itemEpisode.title,
    })),
  );
  const currentIndex = allEpisodes.findIndex(
    (item) => item.season === seasonNumber && item.episode === episodeNumber,
  );
  const previous = allEpisodes[currentIndex - 1];
  const next = allEpisodes[currentIndex + 1];

  return (
    <main className="min-h-screen">
      <SeriesPageBar
        backHref={routes.season(details.slug, seasonNumber)}
        breadcrumb={
          <>
            <Link
              className="border-b border-[#555] font-semibold hover:border-offscript-lime hover:text-offscript-lime"
              href={routes.series(details.slug)}
            >
              {title.name}
            </Link>{" "}
            /{" "}
            <Link
              className="border-b border-[#555] font-semibold hover:border-offscript-lime hover:text-offscript-lime"
              href={routes.season(details.slug, seasonNumber)}
            >
              Season {seasonNumber}
            </Link>{" "}
            / Episode {episodeNumber}
          </>
        }
        placeholder={details.placeholder}
      />
      <SeriesHero
        title={title}
        details={details}
        heading={episode.title}
        artworkLabel={episode.title}
        artworkSubtitle={`S${seasonNumber} · E${episodeNumber}`}
        imageVariant="l"
        meta={
          <>
            <p className="mono">
              Season {seasonNumber} · Episode {episodeNumber} ·{" "}
              {currentIndex + 1} of {allEpisodes.length} in the series
            </p>
            <p className="mt-3.5 text-xl font-semibold">
              <span className="mono block">Directed by</span>
              {episode.director}
            </p>
            <p className="mt-3.5 text-base font-semibold">
              <span className="mono block">Written by</span>
              {episode.writers.join(", ")}
            </p>
            <p className="mono mt-3">
              {formatDate(episode.airDate)} · {details.runtime}
              {aired ? "" : " · Upcoming"}
            </p>
          </>
        }
        actions={
          <ActionButton
            active={isWatched}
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
                : "Mark as Watched"}
          </ActionButton>
        }
      />
      <div className="mx-auto grid max-w-[1100px] gap-[clamp(64px,9vw,120px)] px-page-gutter pb-[120px] pt-[clamp(48px,8vw,96px)] max-md:gap-14">
        <SeriesReaction
          reactionKey={`${details.slug}-s${seasonNumber}e${episodeNumber}`}
          label="This episode only"
        />
        <section className="min-w-0">
          <p className="mono text-offscript-lime">Synopsis</p>
          <LeadText className="text-[clamp(22px,3vw,34px)]">
            {episode.synopsis}
          </LeadText>
          <p className="mono mt-4">
            Spoiler-light premise. Plot twists are kept in the discussions
            below.
          </p>
          <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 max-md:grid-cols-1 max-md:gap-y-0">
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Show
            </dt>
            <dd className="m-0 max-md:mb-3">
              <Link
                className="border-b border-[#555] font-semibold hover:border-offscript-lime hover:text-offscript-lime"
                href={routes.series(details.slug)}
              >
                {title.name}
              </Link>
            </dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Season
            </dt>
            <dd className="m-0 max-md:mb-3">
              <Link
                className="border-b border-[#555] font-semibold hover:border-offscript-lime hover:text-offscript-lime"
                href={routes.season(details.slug, seasonNumber)}
              >
                Season {seasonNumber}
              </Link>
              , episode {episodeNumber} of {season.episodes.length}
            </dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Season progress
            </dt>
            <dd className="m-0 max-md:mb-3">
              {seasonProgress.watched} of {seasonProgress.total} aired episodes
              watched
            </dd>
          </dl>
        </section>
        <SeriesConversations
          details={details}
          title={title.name}
          scope={{
            type: "episode",
            season: seasonNumber,
            episode: episodeNumber,
          }}
          heading="This episode"
        />
        <nav
          className="grid grid-cols-2 gap-4 border-t border-[#333] pt-3"
          aria-label="Episode navigation"
        >
          {previous ? (
            <Link
              className="min-w-0 py-2 no-underline hover:text-offscript-lime "
              href={routes.episode(
                details.slug,
                previous.season,
                previous.episode,
              )}
            >
              <span className="meta block">
                ← S{previous.season} · E{previous.episode}
              </span>
              <span className="block truncate text-sm font-semibold">
                {previous.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              className="min-w-0 py-2 no-underline hover:text-offscript-lime text-right"
              href={routes.episode(details.slug, next.season, next.episode)}
            >
              <span className="meta block">
                S{next.season} · E{next.episode} →
              </span>
              <span className="block truncate text-sm font-semibold">
                {next.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>
    </main>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
