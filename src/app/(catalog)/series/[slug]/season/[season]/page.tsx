import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeasonDetail } from "@/components/television/SeasonDetail";
import { series } from "@/lib/data/series";
import { getSeriesBySlug } from "@/lib/utils/series";

type SeasonPageProps = PageProps<"/series/[slug]/season/[season]">;

export function generateStaticParams() {
  return series.flatMap((details) =>
    details.seasons.map((_, index) => ({
      slug: details.slug,
      season: String(index + 1),
    })),
  );
}

export async function generateMetadata({
  params,
}: SeasonPageProps): Promise<Metadata> {
  const { slug, season } = await params;
  const entry = getSeriesBySlug(slug);
  const seasonNumber = Number(season);
  return entry &&
    Number.isInteger(seasonNumber) &&
    entry.details.seasons[seasonNumber - 1]
    ? { title: `${entry.title.name}, Season ${seasonNumber} — OFFSCRIPT.` }
    : { title: "Season not found — OFFSCRIPT." };
}

export default function SeasonPage({ params }: SeasonPageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen"
          aria-busy="true"
          aria-label="Loading season"
        />
      }
    >
      <SeasonPageContent params={params} />
    </Suspense>
  );
}

async function SeasonPageContent({ params }: Pick<SeasonPageProps, "params">) {
  const { slug, season } = await params;
  const entry = getSeriesBySlug(slug);
  const seasonNumber = Number(season);
  if (
    !entry ||
    !Number.isInteger(seasonNumber) ||
    seasonNumber < 1 ||
    !entry.details.seasons[seasonNumber - 1]
  ) {
    notFound();
  }
  return (
    <SeasonDetail
      title={entry.title}
      details={entry.details}
      seasonNumber={seasonNumber}
    />
  );
}
