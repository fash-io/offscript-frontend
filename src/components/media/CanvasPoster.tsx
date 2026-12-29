"use client";

import Link from "next/link";
import { titles } from "@/lib/data/titles";
import { Artwork } from "@/components/media/Artwork";
import { useQuickView } from "@/hooks/useQuickView";
import { slugify } from "@/lib/utils/slug";

type CanvasPosterProps = {
  index: number;
  x: number;
  y: number;
  w: number;
  m?: number;
  caption?: boolean;
  mutedArt?: boolean;
  /** Go straight to the title page instead of opening Quick View. */
  linked?: boolean;
};

export function CanvasPoster({
  index,
  x,
  y,
  w,
  m = 3,
  caption = false,
  mutedArt = false,
  linked = false,
}: CanvasPosterProps) {
  const title = titles[index];
  const { openQuickView } = useQuickView();

  const className = `group absolute left-[var(--x)] top-[var(--y)] z-[1] block w-[var(--w)] text-left after:absolute after:right-2 after:top-2 after:size-[9px] after:rounded-full after:bg-offscript-lime after:opacity-0 after:transition-opacity hover:after:opacity-100 z-1 hover:z-[2] max-md:relative max-md:left-auto max-md:top-auto max-md:w-auto max-md:transform-none max-md:after:hidden max-md:[&:nth-child(3n)]:mt-[30px] max-md:[grid-column:span_var(--m,3)] [&:hover_.artwork-surface]:scale-[1.045] [&:focus-visible_.artwork-surface]:scale-[1.045]`;
  const label = `${title.name}, ${title.kind} ${title.year}`;
  const content = (
    <>
      <Artwork title={title} variant={title.shape} muted={mutedArt} />
      <div
        className={`pointer-events-none absolute left-0 top-full mt-2 translate-y-[-4px] whitespace- text-[13px] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-md:static max-md:mt-1.5 max-md:translate-y-0 max-md:opacity-100 ${caption ? "mt-3 max-w-[30ch] whitespace-normal text-left text-offscript-muted max-md:mt-2" : "font-semibold"}`}
      >
        {caption ? (
          <>
            <strong className="block font-semibold text-offscript-text mb-0.5">
              {title.name}
            </strong>
            {title.synopsis}
          </>
        ) : (
          <>
            {title.name}
            <i className="block font-mono text-[11px] font-normal not-italic text-offscript-muted">
              {title.kind}, {title.year}
            </i>
          </>
        )}
      </div>
    </>
  );

  return (
    <>
      {linked ? (
        <Link
          className={className}
          data-s={0.25 + (index % 5) * 0.15}
          style={
            {
              "--x": `${x}%`,
              "--y": `${y}%`,
              "--w": `${w}%`,
              "--m": m,
            } as React.CSSProperties
          }
          href={`/${title.kind === "Series" ? "series" : "film"}/${slugify(title.name)}`}
          aria-label={label}
        >
          {content}
        </Link>
      ) : (
        <button
          className={className}
          data-s={0.25 + (index % 5) * 0.15}
          style={
            {
              "--x": `${x}%`,
              "--y": `${y}%`,
              "--w": `${w}%`,
              "--m": m,
            } as React.CSSProperties
          }
          type="button"
          onClick={() => openQuickView(title.name)}
          aria-label={label}
        >
          {content}
        </button>
      )}
    </>
  );
}
