import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/app/PageShell";
import { Artwork } from "@/components/media/Artwork";
import { BackButton } from "@/components/navigation/BackButton";
import { SeriesConversations } from "@/components/television/SeriesConversations";
import { FilmConversations } from "@/components/title/FilmConversations";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import { getSeriesBySlug } from "@/lib/utils/series";
import { slugify } from "@/lib/utils/slug";

export function generateStaticParams() {
  return [
    ...series.map(({ slug }) => ({ slug })),
    ...titles.map((title) => ({ slug: slugify(title.name) })),
  ];
}

export default function DiscussionsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getSeriesBySlug(slug);
  const title =
    entry?.title ?? titles.find((item) => slugify(item.name) === slug);
  if (!title) notFound();

  return (
    <PageShell>
      <BackButton />
      <header className="my-6 flex items-end gap-4">
        <span className="block w-20 shrink-0">
          <Artwork title={title} variant={title.shape} />
        </span>
        <h1 className="text-3xl font-semibold">{title.name}</h1>
      </header>
      {entry ? (
        <SeriesConversations
          details={entry.details}
          title={title.name}
          scope={{ type: "show" }}
          full
        />
      ) : (
        <FilmConversations title={title} full />
      )}
    </PageShell>
  );
}
