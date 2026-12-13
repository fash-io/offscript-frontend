"use client";

import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { DisplayText } from "@/components/shared/DisplayText";
import Link from "next/link";
import { allCollections } from "@/lib/data/collections";

export default function LibraryPage() {
  const { loggedIn, titles: library, savedCollections } = usePrototypeState();

  if (!loggedIn) {
    return (
      <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))]">
        <DisplayText as="h1" className="text-[clamp(48px,9vw,120px)]">Library</DisplayText>
        <p className="mono mt-5">Sign in to manage your watchlist and saved collections.</p>
      </main>
    );
  }

  const groups = [
    ["Watchlist", library.watchlist],
    ["Watched", library.watched],
  ] as const;

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <DisplayText as="h1" className="text-[clamp(48px,9vw,120px)]">Library</DisplayText>
      {groups.map(([label, entries]) => (
        <section className="mt-10" key={label}>
          <p className="mono text-offscript-lime">{label}</p>
          {entries.size ? (
            <div className="mt-4 flex flex-wrap gap-5">
              {[...entries].map((slug) => {
                const title = titles.find((item) => slugify(item.name) === slug);
                return title ? <DiscoveryTitleTile title={title} width={90} key={slug} /> : null;
              })}
            </div>
          ) : (
            <p className="mono mt-3">Nothing here yet.</p>
          )}
        </section>
      ))}
      <section className="mt-10">
        <p className="mono text-offscript-lime">Saved collections</p>
        {savedCollections.size ? (
          <div className="mt-4 grid gap-3">
            {allCollections
              .filter((collection) =>
                savedCollections.has(slugify(collection.title)),
              )
              .map((collection) => (
                <Link
                  className="border-t border-[#333] py-4 no-underline"
                  href={`/collections/${slugify(collection.title)}`}
                  key={collection.title}
                >
                  <strong>{collection.title}</strong>
                  <span className="mono block">
                    {collection.editorial ? "OFFSCRIPT Editorial" : `@${collection.username}`}
                    {" · "}{collection.titleSlugs.length} titles
                  </span>
                </Link>
              ))}
          </div>
        ) : (
          <p className="mono mt-3">Nothing saved yet.</p>
        )}
      </section>
    </main>
  );
}
