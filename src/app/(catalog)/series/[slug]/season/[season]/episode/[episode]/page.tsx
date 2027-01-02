import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EpisodeDetail } from "@/components/television/EpisodeDetail";
import { series } from "@/lib/data/series";
import { getSeriesBySlug } from "@/lib/utils/series";

type EpisodePageProps =
  PageProps<"/series/[slug]/season/[season]/episode/[episode]">;

export function generateStaticParams() {
  return series.flatMap((details) =>
    details.seasons.flatMap((season, seasonIndex) =>
      season.episodes.map((_, episodeIndex) => ({
        slug: details.slug,
        season: String(seasonIndex + 1),
        episode: String(episodeIndex + 1),
      })),
    ),
  );
}

export async function generateMetadata({
  params,
}: EpisodePageProps): Promise<Metadata> {
  const { slug, season, episode } = await params;
  const entry = getSeriesBySlug(slug);
  const seasonNumber = Number(season);
  const episodeNumber = Number(episode);
  const item =
    entry?.details.seasons[seasonNumber - 1]?.episodes[episodeNumber - 1];
  return item && entry
    ? { title: `${item.title} — ${entry.title.name} — OFFSCRIPT.` }
    : { title: "Episode not found — OFFSCRIPT." };
}

export default function EpisodePage({ params }: EpisodePageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen"
          aria-busy="true"
          aria-label="Loading episode"
        />
      }
    >
      <EpisodePageContent params={params} />
    </Suspense>
  );
}

async function EpisodePageContent({
  params,
}: Pick<EpisodePageProps, "params">) {
  const { slug, season, episode } = await params;
  const entry = getSeriesBySlug(slug);
  const seasonNumber = Number(season);
  const episodeNumber = Number(episode);
  if (
    !entry ||
    !Number.isInteger(seasonNumber) ||
    !Number.isInteger(episodeNumber) ||
    seasonNumber < 1 ||
    episodeNumber < 1 ||
    !entry.details.seasons[seasonNumber - 1]?.episodes[episodeNumber - 1]
  ) {
    notFound();
  }
  return (
    <EpisodeDetail
      title={entry.title}
      details={entry.details}
      seasonNumber={seasonNumber}
      episodeNumber={episodeNumber}
    />
  );
}
