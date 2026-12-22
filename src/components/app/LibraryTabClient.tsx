"use client";

import Link from "next/link";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { MembersOnly } from "@/components/app/MembersOnly";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { DisplayText } from "@/components/shared/DisplayText";
import { allCollections } from "@/lib/data/collections";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

const tabs = [
  ["watchlist", "Watchlist"],
  ["watching", "Currently Watching"],
  ["watched", "Watched"],
  ["collections", "Collections"],
] as const;

export default function LibraryTabClient({ tab }: { tab: string }) {
  const { loggedIn, titles: library, savedCollections } = usePrototypeState();
  if (!loggedIn) return <MembersOnly pageName="Library" />;

  const active = tabs.find(([key]) => key === tab)?.[1] ?? "Watchlist";
  const entries =
    tab === "watchlist"
      ? library.watchlist
      : tab === "watched"
        ? library.watched
        : new Set<string>();

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <DisplayText as="h1" className="text-[clamp(48px,9vw,120px)]">Library</DisplayText>
      <div className="mt-7 flex gap-[clamp(16px,3vw,32px)] overflow-x-auto border-b border-[#333]">
        {tabs.map(([key, label]) => (
          <Link key={key} className={`shrink-0 border-b-2 pb-3 font-mono text-xs uppercase tracking-[.08em] no-underline ${tab === key ? "border-offscript-lime text-offscript-text" : "border-transparent text-offscript-muted"}`} href={`/library/${key}`}>
            {label}
          </Link>
        ))}
      </div>
      <section className="mt-8">
        <p className="mono text-offscript-lime">{active}</p>
        {tab === "collections" ? (
          savedCollections.size ? (
            <div className="mt-4 grid gap-3">
              {[...allCollections].filter((collection) => savedCollections.has(slugify(collection.title))).map((collection) => (
                <Link className="border-t border-[#333] py-4 no-underline" href={`/collections/${slugify(collection.title)}`} key={collection.title}>
                  <strong>{collection.title}</strong><span className="mono block">{collection.titleSlugs.length} titles</span>
                </Link>
              ))}
            </div>
          ) : <p className="mono mt-5">No saved collections yet.</p>
        ) : tab === "watching" ? (
          <p className="mono mt-5">Nothing is currently in progress.</p>
        ) : entries.size ? (
          <div className="mt-5 flex flex-wrap gap-5">
            {[...entries].map((slug) => {
              const title = titles.find((item) => slugify(item.name) === slug);
              return title ? <DiscoveryTitleTile title={title} width={90} key={slug} /> : null;
            })}
          </div>
        ) : (
          <p className="mono mt-5">{tab === "watchlist" ? "Your watchlist is empty." : "You haven't marked anything watched."}</p>
        )}
      </section>
    </main>
  );
}
