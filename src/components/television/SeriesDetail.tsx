"use client";

import Link from "next/link";
import { useState } from "react";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import { SeriesConversations } from "@/components/television/SeriesConversations";
import { SeriesHero } from "@/components/television/SeriesHero";
import { SeriesPageBar } from "@/components/television/SeriesPageBar";
import { SeriesProgressBar } from "@/components/television/SeriesProgressBar";
import { SeriesReaction } from "@/components/television/SeriesReaction";
import { SeriesSeasonBrowser } from "@/components/television/SeriesSeasonBrowser";
import { CastAndCrew } from "@/components/title/CastAndCrew";
import { TitleDetailSections } from "@/components/title/TitleDetailSections";
import { TitleFacts } from "@/components/title/TitleFacts";
import { DisplayText } from "@/components/shared/DisplayText";
import { LeadText } from "@/components/shared/LeadText";
import { TitleActions } from "@/components/title/TitleActions";
import type { SeriesDetails } from "@/lib/types/series";
import type { Title } from "@/lib/types/title";
import { getSeriesProgress } from "@/lib/utils/series";

type SeriesDetailProps = {
  title: Title;
  details: SeriesDetails;
};

export function SeriesDetail({ title, details }: SeriesDetailProps) {
  const { watchedEpisodes, toggleSeries } = useSeriesProgress();
  const watched = watchedEpisodes(details.slug);
  const progress = getSeriesProgress(details, watched);
  const [selectedReactionSeason, setSelectedReactionSeason] = useState<
    "show" | number
  >("show");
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
      <TitleDetailSections>
        <CastAndCrew
          credits={details.cast.map((member) => ({
            ...member,
            hue: (member.name.length * 37) % 360,
          }))}
        >
          <>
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
          </>
        </CastAndCrew>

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

        <SeriesSeasonBrowser details={details} watched={watched} />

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
          <TitleFacts
            items={[
              { label: "Created by", value: details.creators.join(" & ") },
              { label: "Status", value: details.status },
              { label: "Run", value: details.run },
              {
                label: "Seasons",
                value: `${details.seasons.length}, with ${episodeCount} episodes${details.note ? `. ${details.note}` : ""}`,
              },
              { label: "Episode length", value: details.runtime },
              ...details.facts,
            ]}
          />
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
      </TitleDetailSections>
      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </main>
  );
}
