import { Suspense } from "react";
import LibraryTabClient from "@/components/app/LibraryTabClient";

export function generateStaticParams() {
  return [
    { tab: "watchlist" },
    { tab: "watching" },
    { tab: "watched" },
    { tab: "collections" },
  ];
}

export default async function LibraryTabPage({
  params,
}: PageProps<"/library/[tab]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <LibraryTabContent params={params} />
    </Suspense>
  );
}

async function LibraryTabContent({
  params,
}: Pick<PageProps<"/library/[tab]">, "params">) {
  const { tab } = await params;
  return <LibraryTabClient tab={tab} />;
}
