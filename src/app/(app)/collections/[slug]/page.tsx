import { Suspense } from "react";
import { notFound } from "next/navigation";
import CollectionDetailClient from "@/components/collections/CollectionDetailClient";
import { allCollections, myCollections } from "@/lib/data/collections";
import { slugify } from "@/lib/utils/slug";
import { PageShell } from "@/components/app/PageShell";

function CollectionLoading() {
  return (
    <PageShell
      className="!max-w-[1084px]"
      aria-busy="true"
      aria-label="Loading collection"
    >
      <span className="sr-only" role="status">
        Loading collection
      </span>
      <div className="mx-auto max-w-[1084px]">
        <div className="mb-7 h-4 w-32 animate-pulse rounded-sm bg-offscript-surface" />
        <div className="grid gap-8 border-b border-[#333] pb-8 md:grid-cols-[minmax(0,1fr)_minmax(220px,32%)]">
          <div className="grid content-center gap-4">
            <div className="h-3 w-44 animate-pulse rounded-sm bg-offscript-surface" />
            <div className="h-16 w-[90%] animate-pulse rounded-sm bg-offscript-surface" />
            <div className="h-4 w-[75%] animate-pulse rounded-sm bg-offscript-surface" />
            <div className="mt-2 flex gap-3">
              <div className="h-10 w-36 animate-pulse rounded-sm bg-offscript-surface" />
              <div className="h-10 w-36 animate-pulse rounded-sm bg-offscript-surface" />
            </div>
          </div>
          <div className="h-[150px] animate-pulse rounded-sm bg-offscript-surface md:h-[180px]" />
        </div>
        <div className="mb-5 mt-8 h-10 w-40 animate-pulse rounded-sm bg-offscript-surface" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div
              className={`grid min-w-0 gap-2 ${index === 2 ? "col-span-2" : ""}`}
              key={index}
            >
              <div className="aspect-[2/3] animate-pulse rounded-sm bg-offscript-surface" />
              <div className="h-4 w-4/5 animate-pulse rounded-sm bg-offscript-surface" />
              <div className="h-3 w-2/5 animate-pulse rounded-sm bg-offscript-surface" />
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

export function generateStaticParams() {
  return [...allCollections, ...myCollections].map((collection) => ({
    slug: slugify(collection.title),
  }));
}

export default async function CollectionPage({
  params,
}: PageProps<"/collections/[slug]">) {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({
  params,
}: Pick<PageProps<"/collections/[slug]">, "params">) {
  const { slug } = await params;
  const collection = [...allCollections, ...myCollections].find(
    (item) => slugify(item.title) === slug,
  );
  if (!collection) notFound();
  return <CollectionDetailClient collection={collection} />;
}
