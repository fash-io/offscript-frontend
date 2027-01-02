"use client";

import Link from "next/link";
import type { FilmCollection } from "@/lib/types/social";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { Artwork } from "@/components/media/Artwork";
import { BackButton } from "@/components/navigation/BackButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { ActionButton } from "@/components/shared/ActionButton";
import { PageShell } from "@/components/app/PageShell";
import { MembersOnly } from "@/components/app/MembersOnly";
import { MyPosts } from "@/components/publish/MyPosts";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

export default function CollectionDetailClient({
  collection,
}: {
  collection: FilmCollection;
}) {
  const {
    loggedIn,
    followedCollections,
    savedCollections,
    toggleCollectionFollow,
    toggleCollectionSave,
  } = usePrototypeState();
  const slug = slugify(collection.title);
  const following = followedCollections.has(slug);
  const saved = savedCollections.has(slug);
  const collectionTitles = collection.titleSlugs
    .map((titleSlug) =>
      titles.find((title) => slugify(title.name) === titleSlug),
    )
    .filter((title): title is (typeof titles)[number] => Boolean(title));
  const own = collection.username === "you";

  if (own && !loggedIn) return <MembersOnly pageName="This collection" />;

  return (
    <PageShell className="!max-w-[1084px]">
      <BackButton
        className="mono border-b border-offscript-lime bg-transparent p-0 pb-1 text-offscript-text"
        fallbackHref="/explore/collections"
      >
        ← Collections
      </BackButton>

      <section className="mt-7 grid min-w-0 items-center gap-8 border-b border-[#333] pb-8 md:grid-cols-[minmax(0,1fr)_minmax(220px,32%)] md:gap-10 md:pb-10">
        <div className="min-w-0">
          <p className="mono text-offscript-lime">
            {own
              ? "Your collection"
              : collection.editorial
                ? "OFFSCRIPT Editorial collection"
                : `Community collection · @${collection.username}`}
          </p>
          <DisplayText
            as="h1"
            className="my-3 break-words text-[clamp(44px,8vw,96px)]"
          >
            {collection.title}
          </DisplayText>
          {collection.description && (
            <p className="why max-w-[58ch] text-base">
              {collection.description}
            </p>
          )}
          {!own && (
            <>
              <div className="mt-5 flex flex-wrap gap-2.5">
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
              <p className="mono mt-3 max-w-[58ch]">
                Following sends updates when the curator changes it. Saving
                bookmarks it privately.
              </p>
            </>
          )}
        </div>

        <div
          className="flex h-[150px] min-w-0 items-center overflow-hidden bg-offscript-surface px-3 py-3 md:h-[180px]"
          aria-label={`${collection.title} cover artwork`}
        >
          {collectionTitles.slice(0, 5).map((title, index) => (
            <Link
              aria-label={`Open ${title.name}`}
              className={`relative h-full w-[62px] flex-none overflow-hidden border-2 border-offscript-surface sm:w-[72px] ${
                index ? "-ml-4" : ""
              }`}
              href={
                title.kind === "Series"
                  ? `/series/${slugify(title.name)}`
                  : `/film/${slugify(title.name)}`
              }
              key={slugify(title.name)}
              style={{ zIndex: index + 1 }}
            >
              <Artwork title={title} />
            </Link>
          ))}
          {!collectionTitles.length && (
            <p className="mono px-3">No titles in this collection yet.</p>
          )}
        </div>
      </section>

      <section className="pt-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="mono mb-1 text-offscript-lime">THE COLLECTION</p>
            <h2 className="font-display text-[clamp(28px,5vw,44px)] font-black uppercase leading-none [font-stretch:62%]">
              {collectionTitles.length}{" "}
              {collectionTitles.length === 1 ? "title" : "titles"}
            </h2>
          </div>
          <span className="mono">
            Curated by{" "}
            {collection.editorial ? "OFFSCRIPT" : `@${collection.username}`}
          </span>
        </div>

        {collectionTitles.length ? (
          <div className="grid grid-flow-dense grid-cols-2 items-end gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-5">
            {collectionTitles.map((title) => {
              const isWide = title.shape === "l";
              return (
                <article
                  className={`min-w-0 ${isWide ? "col-span-2" : ""}`}
                  key={slugify(title.name)}
                >
                  <Link
                    className="group mb-2 block"
                    href={
                      title.kind === "Series"
                        ? `/series/${slugify(title.name)}`
                        : `/film/${slugify(title.name)}`
                    }
                    aria-label={`Open ${title.name}`}
                  >
                    <Artwork title={title} variant={title.shape} />
                  </Link>
                  <strong className="block text-[15px] leading-[1.3]">
                    {title.name}
                  </strong>
                  <span className="mono">
                    {title.year} ·{" "}
                    {title.kind === "Series" ? "TV Show" : "Film"}
                  </span>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="max-w-[56ch] border-t border-[#333] py-6 text-offscript-muted">
            This collection is still taking shape. Check back when its curator
            has added a few titles.
          </p>
        )}
      </section>
      <MyPosts about={`collection:${slug}`} />
    </PageShell>
  );
}
