"use client";

import type { FilmCollection } from "@/lib/types/social";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { DisplayText } from "@/components/shared/DisplayText";
import { ActionButton } from "@/components/shared/ActionButton";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

export default function CollectionDetailClient({
  collection,
}: {
  collection: FilmCollection;
}) {
  const {
    followedCollections,
    savedCollections,
    toggleCollectionFollow,
    toggleCollectionSave,
  } = usePrototypeState();
  const slug = slugify(collection.title);
  const following = followedCollections.has(slug);
  const saved = savedCollections.has(slug);

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:px-4">
        <p className="mono text-offscript-lime">
          {collection.editorial
            ? "OFFSCRIPT Editorial collection"
            : `Community collection · @${collection.username}`}
        </p>
        <DisplayText as="h1" className="my-4 text-[clamp(44px,8vw,110px)]">
          {collection.title}
        </DisplayText>
        {collection.description && <p className="why">{collection.description}</p>}
        <div className="mt-5 flex gap-3">
          <ActionButton
            active={following}
            aria-pressed={following}
            onClick={() => toggleCollectionFollow(slug)}
          >
            {following ? "Following" : "Follow collection"}
          </ActionButton>
          <ActionButton
            active={saved}
            aria-pressed={saved}
            onClick={() => toggleCollectionSave(slug)}
          >
            {saved ? "Saved" : "Save collection"}
          </ActionButton>
        </div>
        <p className="mono mt-4">
          Following sends updates when the curator changes it. Saving bookmarks
          it privately.
        </p>
        <div className="mt-10 flex flex-wrap gap-5">
          {collection.titleSlugs.map((titleSlug) => {
            const title = titles.find(
              (item) => slugify(item.name) === titleSlug,
            );
            return title ? (
              <DiscoveryTitleTile title={title} width={110} key={titleSlug} />
            ) : null;
          })}
        </div>
    </main>
  );
}
