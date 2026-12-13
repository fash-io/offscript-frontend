import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilmDetail } from "@/components/title/FilmDetail";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { getTitleBySlug } from "@/lib/utils/title-lookup";

type FilmPageProps = PageProps<"/film/[slug]">;

export function generateStaticParams() {
  return titles
    .filter((title) => title.kind === "Film")
    .map((title) => ({ slug: slugify(title.name) }));
}

export async function generateMetadata({
  params,
}: FilmPageProps): Promise<Metadata> {
  const { slug } = await params;
  const title = getTitleBySlug(slug);
  return title?.kind === "Film"
    ? { title: `${title.name} (${title.year}) — OFFSCRIPT.` }
    : { title: "Film not found — OFFSCRIPT." };
}

export default function FilmPage({ params }: FilmPageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen"
          aria-busy="true"
          aria-label="Loading film"
        />
      }
    >
      <FilmContent params={params} />
    </Suspense>
  );
}

async function FilmContent({ params }: Pick<FilmPageProps, "params">) {
  const { slug } = await params;
  const title = getTitleBySlug(slug);
  if (!title || title.kind !== "Film") notFound();
  return <FilmDetail title={title} />;
}
