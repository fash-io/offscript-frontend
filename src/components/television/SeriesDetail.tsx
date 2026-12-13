"use client";

import Link from "next/link";
import { useState } from "react";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import { SeriesConversations } from "@/components/television/SeriesConversations";
import { SeriesHero } from "@/components/television/SeriesHero";
import { SeriesPageBar } from "@/components/television/SeriesPageBar";
import { SeriesProgressBar } from "@/components/television/SeriesProgressBar";
import { SeriesReaction } from "@/components/television/SeriesReaction";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { LeadText } from "@/components/shared/LeadText";
import { TitleActions } from "@/components/title/TitleActions";
import { routes } from "@/lib/constants/routes";
import type { SeriesDetails } from "@/lib/types/series";
import type { Title } from "@/lib/types/title";
import {
  getSeasonProgress,
  getSeriesProgress,
  isSeriesEpisodeAired,
} from "@/lib/utils/series";
import { SeriesReactionCompact } from "./SeriesReactionCompact";

type SeriesDetailProps = {
  title: Title;
  details: SeriesDetails;
};

export function SeriesDetail({ title, details }: SeriesDetailProps) {
  const { watchedEpisodes, toggleSeries } = useSeriesProgress();
  const watched = watchedEpisodes(details.slug);
  const progress = getSeriesProgress(details, watched);
  const [selectedPreviewSeason, setSelectedPreviewSeason] = useState(1);
  const [selectedReactionSeason, setSelectedReactionSeason] = useState<
    "show" | number
  >("show");
  const [crewOpen, setCrewOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const episodeCount = details.seasons.reduce(
    (total, item) => total + item.episodes.length,
    0,
  );

  return (
    <main className="min-h-screen">
      <SeriesPageBar
        backHref="/explore/shows"
        breadcrumb={`${title.name} · TV series`}
        placeholder={details.placeholder}
      />
      <SeriesHero
        title={title}
        details={details}
        heading={title.name}
        meta={
          <>
            <p className="mono">
              {details.run} · {details.status} · {details.seasons.length}{" "}
              seasons · {episodeCount} episodes · {details.genres.join(" · ")}
            </p>
            <p className="mt-3.5 text-xl font-semibold">
              <span className="mono block">Created by</span>
              {details.creators.join(" & ")}
            </p>
            {details.placeholder && (
              <p className="mono mt-3 text-offscript-lime">
                Placeholder series. Episodes, cast and credits are invented for
                the prototype.
              </p>
            )}
            <LeadText className="mt-4 max-w-[46ch] text-lg">
              {details.synopsis}
            </LeadText>
            <p className="mono my-4 mb-2">
              Your progress: {progress.watched} of {progress.total} aired
              episodes
            </p>
            <SeriesProgressBar
              watched={progress.watched}
              total={progress.total}
            />
            <p className="mono mt-2">{progress.status}</p>
          </>
        }
        actions={
          <TitleActions
            title={title}
            watched={progress.status === "Watched"}
            onToggleWatched={() => {
              toggleSeries(details);
              setNotice(
                progress.status === "Watched"
                  ? "Series progress cleared."
                  : "Series marked watched.",
              );
            }}
          />
        }
      />
      <div className="mx-auto grid max-w-[1100px] gap-[clamp(64px,9vw,120px)] px-[clamp(16px,4vw,48px)] pb-[120px] pt-[clamp(48px,8vw,96px)] max-md:gap-14">
        <section className="min-w-0">
          <p className="mono text-offscript-lime">Cast and crew</p>
          <div className="my-5 mb-7 flex flex-wrap gap-x-[clamp(20px,4vw,56px)] gap-y-5">
            {details.cast.map((member, index) => (
              <div
                className="flex items-center gap-3"
                style={{ marginTop: `${(index * 23) % 40}px` }}
                key={member.name}
              >
                <InitialAvatar
                  hue={(member.name.length * 37) % 360}
                  initials={member.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                  large
                />
                <span>
                  <span className="border-b border-[#555] font-semibold">
                    {member.name}
                  </span>
                  <i className="block font-mono text-[11px] not-italic text-offscript-muted">
                    {member.character}
                  </i>
                </span>
              </div>
            ))}
          </div>
          <button
            className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold"
            type="button"
            aria-expanded={crewOpen}
            onClick={() => setCrewOpen((open) => !open)}
          >
            {crewOpen ? "Hide full cast and crew" : "Full cast and crew"}
          </button>
          {crewOpen && (
            <div className="mt-5 grid gap-2">
              <p className="mono">Created by</p>
              <p>{details.creators.join(", ")}</p>
              <p className="mono">Directors, across episodes</p>
              <p>
                {[
                  ...new Set(
                    details.seasons.flatMap((item) =>
                      item.episodes.map((episode) => episode.director),
                    ),
                  ),
                ].join(", ")}
              </p>
              <p className="mono">Writers, across episodes</p>
              <p>
                {[
                  ...new Set(
                    details.seasons.flatMap((item) =>
                      item.episodes.flatMap((episode) => episode.writers),
                    ),
                  ),
                ].join(", ")}
              </p>
              <p className="mono">Music</p>
              <p>{details.music.join(", ")}</p>
              <p className="mono">
                Only the leading cast is listed in the prototype data.
              </p>
            </div>
          )}
        </section>

        <section className="min-w-0">
          <div className="mono text-offscript-lime">Community reaction</div>
          <div
            className="my-3 flex flex-wrap gap-x-5 gap-y-2"
            role="tablist"
            aria-label="Reaction scope"
          >
            <button
              className={`border-b-2 py-1 text-[13px] font-medium transition-colors ${selectedReactionSeason === "show" ? "border-offscript-lime text-offscript-text" : "border-transparent text-offscript-muted"}`}
              type="button"
              role="tab"
              aria-selected={selectedReactionSeason === "show"}
              onClick={() => setSelectedReactionSeason("show")}
            >
              Show
            </button>
            {details.seasons.map((_, index) => (
              <button
                className={`border-b-2 py-1 text-[13px] font-medium transition-colors ${selectedReactionSeason === index + 1 ? "border-offscript-lime text-offscript-text" : "border-transparent text-offscript-muted"}`}
                type="button"
                role="tab"
                aria-selected={selectedReactionSeason === index + 1}
                key={index}
                onClick={() => setSelectedReactionSeason(index + 1)}
              >
                Season {index + 1}
              </button>
            ))}
          </div>
          <SeriesReaction
            reactionKey={
              selectedReactionSeason === "show"
                ? details.slug
                : `${details.slug}-s${selectedReactionSeason}`
            }
            label={
              selectedReactionSeason === "show"
                ? "The whole show"
                : `Season ${selectedReactionSeason} only`
            }
          />
        </section>

        <SeriesConversations
          details={details}
          title={title.name}
          scope={{ type: "show" }}
          heading={`Talk about ${title.name}`}
        />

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
                className={`text-[clamp(56px,9vw,120px)] font-display font-black leading-[.9] transition-colors [font-stretch:62%] max-md:text-[clamp(48px,16vw,72px)] ${selectedPreviewSeason === index + 1 ? "text-offscript-text after:mt-1.5 after:block after:h-1 after:bg-offscript-lime after:content-['']" : "text-[#555] hover:text-offscript-muted"}`}
                type="button"
                role="tab"
                aria-label={`Season ${index + 1}`}
                aria-selected={selectedPreviewSeason === index + 1}
                key={index}
                onClick={() => setSelectedPreviewSeason(index + 1)}
              >
                {index + 1}
              </button>
            ))}
          </div>
          {selectedPreviewSeason > 0 && (
            <SeasonPreview
              details={details}
              seasonNumber={selectedPreviewSeason}
              season={details.seasons[selectedPreviewSeason - 1]}
              watched={watched}
            />
          )}
        </section>

        <section className="min-w-0">
          <p className="mono text-offscript-lime">About the show</p>
          <LeadText className="text-[clamp(22px,3vw,34px)]">
            {details.synopsis}
          </LeadText>
          {aboutOpen && (
            <p className="mt-4 max-w-[62ch] leading-[1.55]">
              {details.extendedSynopsis}
            </p>
          )}
          <button
            className="mt-4 border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold"
            type="button"
            aria-expanded={aboutOpen}
            onClick={() => setAboutOpen((open) => !open)}
          >
            {aboutOpen ? "Read less" : "Read more"}
          </button>
          <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 max-md:grid-cols-1 max-md:gap-y-0">
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Created by
            </dt>
            <dd className="m-0 max-md:mb-3">{details.creators.join(" & ")}</dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Status
            </dt>
            <dd className="m-0 max-md:mb-3">{details.status}</dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Run
            </dt>
            <dd className="m-0 max-md:mb-3">{details.run}</dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Seasons
            </dt>
            <dd className="m-0 max-md:mb-3">
              {details.seasons.length}, with {episodeCount} episodes
              {details.note ? `. ${details.note}` : ""}
            </dd>
            <dt className="font-mono text-xs font-normal text-offscript-muted">
              Episode length
            </dt>
            <dd className="m-0 max-md:mb-3">{details.runtime}</dd>
            {details.facts.map((fact) => (
              <Fact key={fact.label} label={fact.label} value={fact.value} />
            ))}
          </dl>
          <p className="mono mt-5 text-offscript-lime">
            This page keeps plot revelations out. Episode credits are compiled
            for the prototype; verify before publishing.
          </p>
        </section>

        <section className="min-w-0">
          <DisplayText as="h2" className="text-[clamp(30px,5.2vw,90px)]">
            More to discover
          </DisplayText>
          <p className="mono">
            Other series by {details.creators.join(" and ")}
          </p>
          <p className="mb-5 mt-1">None in the prototype catalogue yet.</p>
          <p className="mono">Other series with the same cast</p>
          <p className="mb-7 mt-1">None in the prototype catalogue yet.</p>
          <p className="mono text-offscript-lime">Films in the same genres</p>
          <p className="mt-1">{details.genres.join(" · ")}</p>
          <Link
            className="mt-5 inline-block border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold no-underline"
            href="/explore/shows"
          >
            Back to television
          </Link>
        </section>
      </div>
      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </main>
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

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="font-mono text-xs font-normal text-offscript-muted">
        {label}
      </dt>
      <dd className="m-0 max-md:mb-3">{value}</dd>
    </>
  );
}
