"use client";

import { useRef } from "react";
import { ActionButton } from "@/components/shared/ActionButton";
import { trailers } from "@/lib/data/trailers";

/** Renders nothing unless we have an official trailer. Loads only on request. */
export function TrailerButton({ slug, name }: { slug: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const videoId = trailers[slug];
  if (!videoId) return null;

  const open = () => {
    const player = document.createElement("iframe");
    player.src = `https://www.youtube-nocookie.com/embed/${videoId}`;
    player.title = `${name} official trailer`;
    player.allow = "fullscreen; encrypted-media; picture-in-picture";
    player.className = "aspect-video w-full border-0";
    frame.current?.replaceChildren(player);
    dialog.current?.showModal();
  };

  return (
    <>
      <ActionButton type="button" onClick={open}>
        ▶ Watch trailer
      </ActionButton>
      <dialog
        aria-label={`${name} trailer`}
        className="m-auto w-[min(960px,94vw)] border-0 bg-offscript-surface p-3 text-offscript-text backdrop:bg-black/80"
        onClose={() => frame.current?.replaceChildren()}
        ref={dialog}
      >
        <button
          className="mono mb-2 ml-auto block min-h-11 px-2 underline"
          type="button"
          onClick={() => dialog.current?.close()}
        >
          Close
        </button>
        <div ref={frame} />
      </dialog>
    </>
  );
}
