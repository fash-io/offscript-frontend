import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SampleEntity } from "@/components/feed/SampleEntity";
import { sampleEntity } from "@/lib/data/feed";
import { SeriesDetail } from "@/components/television/SeriesDetail";
import { series } from "@/lib/data/series";
import { getSeriesBySlug } from "@/lib/utils/series";

type SeriesPageProps = PageProps<"/series/[slug]">;

export function generateStaticParams() {
  return series.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: SeriesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getSeriesBySlug(slug);
  return entry
    ? { title: `${entry.title.name} — OFFSCRIPT.` }
    : {
        title: `${sampleEntity(slug, "series")?.name ?? "Series not found"} — OFFSCRIPT.`,
      };
}

export default function SeriesPage({ params }: SeriesPageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen"
          aria-busy="true"
          aria-label="Loading series"
        />
      }
    >
      <SeriesPageContent params={params} />
    </Suspense>
  );
}

async function SeriesPageContent({ params }: Pick<SeriesPageProps, "params">) {
  const { slug } = await params;
  const entry = getSeriesBySlug(slug);
  if (!entry) {
    const sample = sampleEntity(slug, "series");
    if (sample) return <SampleEntity entity={sample} />;
    notFound();
  }
  return (
    <SeriesDetail key={slug} title={entry.title} details={entry.details} />
  );
}
