"use client";

import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { FilmRelatedTitleTile } from "@/components/title/FilmRelatedTitles";
import type { Title } from "@/lib/types/title";

export function FilmPersonPreview({
  person,
  titles,
  isDirector,
  isActor,
  onClose,
}: {
  person: string;
  titles: Title[];
  isDirector: boolean;
  isActor: boolean;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]"
      role="presentation"
      onMouseDown={onClose}
    >
      <dialog
        className="fixed left-1/2 top-1/2 m-0 max-h-[90vh] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent"
        open
        aria-label={`${person} profile`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          className="sticky top-0 z-[2] float-right mx-4 mt-3.5 border-b-2 border-offscript-lime bg-offscript-surface p-1 font-mono text-xs font-medium uppercase"
          type="button"
          onClick={onClose}
        >
          Close
        </button>
        <div className="grid gap-4 p-7">
          <div className="flex items-center gap-3">
            <InitialAvatar
              hue={(person.length * 37) % 360}
              initials={person
                .split(" ")
                .map((part) => part[0])
                .join("")}
              large
            />
            <span>
              <h2>{person}</h2>
              <span className="mono">
                {isDirector && isActor
                  ? "Director and actor"
                  : isDirector
                    ? "Director"
                    : "Actor"}{" "}
                · profile preview
              </span>
            </span>
          </div>
          <p className="mono">In this catalogue</p>
          <div className="my-6 flex flex-wrap items-start gap-x-3.5 gap-y-[18px]">
            {titles.map((title, index) => (
              <FilmRelatedTitleTile item={title} index={index} key={title.name} />
            ))}
          </div>
          {!titles.length && (
            <p className="mono">
              No other credits are listed in the prototype catalogue.
            </p>
          )}
        </div>
      </dialog>
    </div>
  );
}
