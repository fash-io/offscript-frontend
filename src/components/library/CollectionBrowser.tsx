"use client";

import Link from "next/link";
import { useState } from "react";
import { CollectionStack } from "@/components/collections/CollectionStack";
import { collectionUpdated } from "@/lib/data/collections";
import { titles } from "@/lib/data/titles";
import type { FilmCollection } from "@/lib/types/social";
import { slugify } from "@/lib/utils/slug";

type Sort = "saved" | "updated" | "alpha";

const updatedLabel = (collection: FilmCollection) =>
  new Date(collectionUpdated(collection)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

/** Dense, searchable list of the member’s own and saved collections. */
export function CollectionBrowser({
  mine,
  saved,
}: {
  /** Both lists arrive most recently saved first. */
  mine: FilmCollection[];
  saved: FilmCollection[];
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("saved");
  const needle = query.trim().toLowerCase();

  const arrange = (list: FilmCollection[]) =>
    list
      .filter((collection) =>
        [
          collection.title,
          collection.username,
          ...collection.titleSlugs.map(
            (slug) =>
              titles.find((title) => slugify(title.name) === slug)?.name ?? "",
          ),
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      )
      .sort((a, b) =>
        sort === "alpha"
          ? a.title.localeCompare(b.title)
          : sort === "updated"
            ? collectionUpdated(b).localeCompare(collectionUpdated(a))
            : 0,
      );

  const groups = [
    {
      heading: "My Collections",
      list: arrange(mine),
      empty: "You haven’t made a collection yet.",
    },
    {
      heading: "Saved Collections",
      list: arrange(saved),
      empty: "Collections you save from Explore appear here.",
    },
  ];
  const found = groups[0].list.length + groups[1].list.length;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <input
          type="search"
          aria-label="Search your collections"
          placeholder="Search by name, creator or title"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-h-11 min-w-0 flex-[1_1_260px] border-0 border-b border-[#555] bg-transparent text-base focus:border-offscript-lime"
        />
        <label className="mono flex min-h-11 items-center gap-2">
          Sort
          <select
            className="min-h-11 border border-[#333] bg-offscript-surface px-2 text-offscript-text"
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
          >
            <option value="saved">Recently Saved</option>
            <option value="updated">Recently Updated</option>
            <option value="alpha">Alphabetical</option>
          </select>
        </label>
      </div>
      <p className="sr-only" role="status">
        {needle ? `${found} collections match` : ""}
      </p>

      {needle && !found ? (
        <p className="py-8 text-offscript-muted">
          No collections match “{query.trim()}”.
        </p>
      ) : (
        groups.map(
          ({ heading, list, empty }) =>
            (!needle || list.length > 0) && (
              <section className="mt-8" key={heading}>
                <h2 className="m-0 mb-2 text-base font-semibold">
                  {heading}{" "}
                  <span className="font-normal text-offscript-muted">
                    {list.length}
                  </span>
                </h2>
                {list.length ? (
                  <ul className="m-0 grid list-none grid-cols-1 gap-x-8 p-0 min-[901px]:grid-cols-2">
                    {list.map((collection) => (
                      <li
                        className="min-w-0 border-t border-[#333]"
                        key={collection.title}
                      >
                        <CollectionRow collection={collection} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="m-0 border-t border-[#333] py-4 text-sm text-offscript-muted">
                    {empty}
                  </p>
                )}
              </section>
            ),
        )
      )}
    </div>
  );
}

function CollectionRow({ collection }: { collection: FilmCollection }) {
  const creator =
    collection.username === "you"
      ? "you"
      : collection.editorial
        ? collection.username
        : `@${collection.username}`;
  const creatorHref =
    !collection.editorial && collection.username !== "you"
      ? `/members/${collection.username}`
      : undefined;
  const href = `/collections/${slugify(collection.title)}`;

  return (
    <div className="flex min-h-[72px] items-center gap-3 py-2">
      <Link aria-hidden="true" tabIndex={-1} className="flex-none" href={href}>
        <CollectionStack slugs={collection.titleSlugs} />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          className="block truncate text-[15px] font-semibold no-underline hover:text-offscript-lime"
          href={href}
        >
          {collection.title}
        </Link>
        <p className="m-0 mt-0.5 flex flex-wrap gap-x-3 text-[13px] text-offscript-muted">
          <span>
            by{" "}
            {creatorHref ? (
              <Link className="underline" href={creatorHref}>
                {creator}
              </Link>
            ) : (
              creator
            )}
          </span>
          <span>{collection.titleSlugs.length} titles</span>
          <span>Updated {updatedLabel(collection)}</span>
        </p>
      </div>
    </div>
  );
}
