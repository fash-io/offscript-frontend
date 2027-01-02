import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { NewsStory } from "@/components/feed/NewsStory";
import { stories } from "@/lib/data/feed";

export function generateStaticParams() {
  return stories.map((story) => ({ id: story.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/news/[id]">): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `${stories.find((story) => story.id === id)?.headline ?? "Story not found"} — OFFSCRIPT.`,
  };
}

export default function NewsPage({ params }: PageProps<"/news/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <NewsContent params={params} />
    </Suspense>
  );
}

async function NewsContent({
  params,
}: Pick<PageProps<"/news/[id]">, "params">) {
  const { id } = await params;
  const story = stories.find((item) => item.id === id);
  if (!story) notFound();
  return <NewsStory story={story} />;
}
