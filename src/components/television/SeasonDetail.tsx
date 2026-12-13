"use client";

import Link from "next/link";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import { EpisodeList } from "@/components/television/SeriesDetail";
import { SeriesConversations } from "@/components/television/SeriesConversations";
import { SeriesHero } from "@/components/television/SeriesHero";
import { SeriesPageBar } from "@/components/television/SeriesPageBar";
import { SeriesProgressBar } from "@/components/television/SeriesProgressBar";
import { SeriesReaction } from "@/components/television/SeriesReaction";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { LeadText } from "@/components/shared/LeadText";
import { routes } from "@/lib/constants/routes";
import type { SeriesDetails } from "@/lib/types/series";
import type { Title } from "@/lib/types/title";
import { getSeasonProgress } from "@/lib/utils/series";

type SeasonDetailProps = {
  title: Title;
  details: SeriesDetails;
  seasonNumber: number;
};

export function SeasonDetail({
  title,
  details,
  seasonNumber,
}: SeasonDetailProps) {
  const { watchedEpisodes, toggleSeason } = useSeriesProgress();
  const watched = watchedEpisodes(details.slug);
  const season = details.seasons[seasonNumber - 1];
  const progress = getSeasonProgress(details, watched, seasonNumber);
  const year = season.year;

  return (
    <main className="min-h-screen">
      <SeriesPageBar
        backHref={routes.series(details.slug)}
        breadcrumb={
          <>
            <Link
              className="border-b border-[#555] font-semibold hover:border-offscript-lime hover:text-offscript-lime"
              href={routes.series(details.slug)}
            >
              {title.name}
            </Link>{" "}
            / Season {seasonNumber}
          </>
        }
        placeholder={details.placeholder}
      />
      <SeriesHero
        title={title}
        details={details}
        heading={`Season ${seasonNumber}`}
        artworkLabel={`Season ${seasonNumber}`}
        artworkSubtitle={title.name}
        headingSize="min(15vw, 220px)"
        meta={
          <>
            <p className="mono">
              {title.name} · {year} · {season.episodes.length} episodes ·{" "}
              {progress.status}
            </p>
            <p className="mono mt-3">
              Aired {formatDate(season.episodes[0].airDate)} to{" "}
              {formatDate(season.episodes[season.episodes.length - 1].airDate)}
            </p>
            <LeadText className="mt-4 max-w-[46ch] text-lg">
              {season.synopsis}
            </LeadText>
            <p className="mono mt-4 text-offscript-lime">
              Contains spoilers for Season {seasonNumber} and earlier.
            </p>
            <p className="mono mt-3">
              {progress.watched} of {progress.total} aired watched
            </p>
            <SeriesProgressBar
              watched={progress.watched}
              total={progress.total}
            />
          </>
        }
        actions={
          <ActionButton
            active={progress.status === "Watched"}
            type="button"
            aria-pressed={progress.status === "Watched"}
            onClick={() => toggleSeason(details, seasonNumber)}
          >
            {progress.status === "Watched"
              ? "Season watched. Undo"
              : "Mark Season Watched"}
          </ActionButton>
        }
      />
      <div className="mx-auto grid max-w-[1100px] gap-[clamp(64px,9vw,120px)] px-[clamp(16px,4vw,48px)] pb-[120px] pt-[clamp(48px,8vw,96px)] max-md:gap-14">
        <SeriesReaction
          reactionKey={`${details.slug}-s${seasonNumber}`}
          label={`Season ${seasonNumber} only`}
        />
        <div id="discussions">
          <SeriesConversations
            details={details}
            title={title.name}
            scope={{ type: "season", season: seasonNumber }}
            heading={`Season ${seasonNumber} discussions`}
          />
        </div>
        <section>
          <DisplayText as="h2">Episodes</DisplayText>
          <EpisodeList
            details={details}
            seasonNumber={seasonNumber}
            season={season}
          />
        </section>
        <nav
          className="flex flex-wrap justify-between gap-5 border-t border-[#333] pt-5 max-md:flex-col"
          aria-label="Season navigation"
        >
          {seasonNumber > 1 ? (
            <Link
              className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold no-underline max-md:py-2 max-md:text-left"
              href={routes.season(details.slug, seasonNumber - 1)}
            >
              ← Season {seasonNumber - 1}
            </Link>
          ) : (
            <span />
          )}
          {seasonNumber < details.seasons.length ? (
            <Link
              className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold no-underline max-md:py-2 max-md:text-left"
              href={routes.season(details.slug, seasonNumber + 1)}
            >
              Season {seasonNumber + 1} →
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
