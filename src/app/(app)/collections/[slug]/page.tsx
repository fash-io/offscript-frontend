import { Suspense } from "react";
import { notFound } from "next/navigation";
import CollectionDetailClient from "@/components/collections/CollectionDetailClient";
import { allCollections } from "@/lib/data/collections";
import { slugify } from "@/lib/utils/slug";

export function generateStaticParams() {
  return allCollections.map((collection) => ({ slug: slugify(collection.title) }));
}

export default async function CollectionPage({
  params,
}: PageProps<"/collections/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({
  params,
}: Pick<PageProps<"/collections/[slug]">, "params">) {
  const { slug } = await params;
  const collection = allCollections.find((item) => slugify(item.title) === slug);
  if (!collection) notFound();
  return <CollectionDetailClient collection={collection} />;
}
