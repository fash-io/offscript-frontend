"use client";

import { slugify } from "@/lib/utils/slug";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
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
import { LeadText } from "@/components/shared/LeadText";
import { Disclosure } from "@/components/title/Disclosure";
import { PeopleLinks } from "@/components/title/PersonLink";
import { RelatedTitles } from "@/components/title/RelatedTitles";
import { TrailerButton } from "@/components/title/TrailerButton";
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
  const { loggedIn, titles: library, toggleTitleAction } = usePrototypeState();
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
      <SeriesPageBar backHref="/explore/shows" breadcrumb={title.name} />
      <SeriesHero
        title={title}
        details={details}
        heading={title.name}
        meta={
          <>
            <p className="mono">
              {details.run} · {details.status}
              {episodeCount > 0 &&
                ` · ${details.seasons.length} seasons · ${episodeCount} episodes`}
              {" · "}
              {details.genres.join(" · ")}
            </p>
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
          <div className="flex flex-wrap gap-2">
            <TitleActions
              title={title}
              watched={progress.status === "Watched"}
              onToggleWatched={() => {
                toggleSeries(details);
                // Keep the Library's Watched list in step with the episodes.
                const slug = slugify(title.name);
                const marking = progress.status !== "Watched";
                if (loggedIn && marking !== library.watched.has(slug))
                  toggleTitleAction(slug, "watched");
                setNotice(
                  progress.status === "Watched"
                    ? "Series progress cleared."
                    : "Series marked watched.",
                );
              }}
            />
            <TrailerButton name={title.name} slug={details.slug} />
          </div>
        }
      />
      <TitleDetailSections>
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
          <p className="mt-8">
            <span className="mono block">Created by</span>
            <PeopleLinks names={details.creators} />
          </p>
          <Disclosure label="More details">
            <TitleFacts
              items={[
                { label: "Status", value: details.status },
                { label: "Run", value: details.run },
                ...(episodeCount > 0
                  ? [
                      {
                        label: "Seasons",
                        value: `${details.seasons.length}, with ${episodeCount} episodes${details.note ? `. ${details.note}` : ""}`,
                      },
                    ]
                  : []),
                { label: "Episode length", value: details.runtime },
                ...details.facts,
              ]}
            />
          </Disclosure>
        </section>

        <CastAndCrew
          behindLabel="Behind the show"
          credits={details.cast.map((member) => ({
            ...member,
            hue: (member.name.length * 37) % 360,
          }))}
        >
          <>
            <p className="mono">Created by</p>
            <p>
              <PeopleLinks names={details.creators} />
            </p>
            <p className="mono">Directors, across episodes</p>
            <p>
              {[
                ...new Set(
                  details.seasons.flatMap((item) =>
                    item.episodes.map((episode) => episode.director),
                  ),
                ),
              ].join(", ") || "Not listed yet"}
            </p>
            <p className="mono">Writers, across episodes</p>
            <p>
              {[
                ...new Set(
                  details.seasons.flatMap((item) =>
                    item.episodes.flatMap((episode) => episode.writers),
                  ),
                ),
              ].join(", ") || "Not listed yet"}
            </p>
            <p className="mono">Music</p>
            <p>{details.music.join(", ") || "Not listed yet"}</p>
            <p className="mono">
              Cinematographers, editors and producers aren’t listed yet.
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
          />
        </section>

        {episodeCount > 0 ? (
          <SeriesSeasonBrowser details={details} watched={watched} />
        ) : (
          <p className="mono">Episode guide not added yet.</p>
        )}

        <SeriesConversations
          details={details}
          title={title.name}
          scope={{ type: "show" }}
          heading="What people are saying"
        />

        <RelatedTitles title={title} />
      </TitleDetailSections>
      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </main>
  );
}
