"use client";

import { useState } from "react";
import { DiscoveryTitleTile } from "@/components/community/DiscoveryTitleTile";
import { CARD_LAYOUTS } from "@/lib/constants/card-layout";
import type { Title } from "@/lib/types/title";

export function FilmRelatedTitles({
  title,
  items,
}: {
  title: string;
  items: Title[];
}) {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState<"next" | "previous" | null>(null);
  const pageSize = 4;
  const pageCount = Math.ceil(items.length / pageSize);
  const visibleItems = items.slice(page * pageSize, (page + 1) * pageSize);

  const changePage = (offset: number) => {
    setDirection(offset > 0 ? "next" : "previous");
    setPage((current) =>
      Math.max(0, Math.min(pageCount - 1, current + offset)),
    );
  };

  return (
    <div className="mt-7">
      <div className="flex items-center justify-between gap-4">
        <p className="mono text-offscript-lime">{title}</p>
        {pageCount > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <span className="font-mono text-[11px] text-offscript-muted">
              {page * pageSize + 1}–
              {Math.min((page + 1) * pageSize, items.length)} / {items.length}
            </span>
            <button
              aria-label="Previous four films"
              className="grid size-9 place-items-center border border-[#4a4a4a] text-xl leading-none transition-colors hover:border-offscript-lime hover:text-offscript-lime disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#4a4a4a] disabled:hover:text-inherit"
              disabled={page === 0}
              onClick={() => changePage(-1)}
              type="button"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              aria-label="Next four films"
              className="grid size-9 place-items-center border border-[#4a4a4a] text-xl leading-none transition-colors hover:border-offscript-lime hover:text-offscript-lime disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#4a4a4a] disabled:hover:text-inherit"
              disabled={page === pageCount - 1}
              onClick={() => changePage(1)}
              type="button"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>
      <div
        aria-live="polite"
        className={`my-6 flex flex-wrap items-start gap-x-3.5 gap-y-[18px] motion-reduce:animate-none ${
          direction === "next"
            ? "animate-related-films-next"
            : direction === "previous"
              ? "animate-related-films-previous"
              : ""
        }`}
        key={page}
      >
        {visibleItems.map((item) => (
          <FilmRelatedTitleTile
            item={item}
            index={items.findIndex((candidate) => candidate.name === item.name)}
            key={item.name}
          />
        ))}
      </div>
    </div>
  );
}

export function FilmRelatedTitleTile({
  item,
  index,
}: {
  item: Title;
  index: number;
}) {
  const layout = CARD_LAYOUTS[index % CARD_LAYOUTS.length];
  return (
    <DiscoveryTitleTile
      title={item}
      width={layout.width}
      marginTop={layout.marginTop}
      subtitle={`${item.name} · ${item.year}`}
      key={item.name}
    />
  );
}
