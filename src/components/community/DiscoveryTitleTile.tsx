"use client";

import Link from "next/link";
import type { Title } from "@/lib/types/title";
import { Artwork } from "@/components/media/Artwork";
import { useQuickView } from "@/hooks/useQuickView";
import { slugify } from "@/lib/utils/slug";

type DiscoveryTitleTileProps = {
  title: Title;
  width: number | string;
  subtitle?: string;
  marginTop?: number;
  hideLabel?: boolean;
  muted?: boolean;
  variant?: "p" | "l" | "s";
  /** Go straight to the title page instead of Quick View. */
  linked?: boolean;
};

export function DiscoveryTitleTile({
  title,
  width,
  subtitle,
  marginTop = 0,
  hideLabel = false,
  muted = false,
  variant,
  linked = false,
}: DiscoveryTitleTileProps) {
  const { openQuickView } = useQuickView();

  const className =
    "relative group block flex-none text-left no-underline [&_.artwork-surface]:mb-0 [&_.mono]:mt-1.5 [&_.mono]:block [&_.mono]:text-offscript-muted [&:hover_.mono]:text-offscript-lime [&:focus-visible_.mono]:text-offscript-lime";
  const content = (
    <>
      <Artwork title={title} variant={variant ?? title.shape} muted={muted} />
      {!hideLabel && (
        <span className="mono text-[11px]">
          {subtitle ?? `${title.name}${title.kind === "Series" ? " · TV" : ""}`}
        </span>
      )}
    </>
  );

  return (
    <>
      {linked ? (
        <Link
          aria-label={title.name}
          className={className}
          href={`/${title.kind === "Series" ? "series" : "film"}/${slugify(title.name)}`}
          style={{ width, marginTop }}
        >
          {content}
        </Link>
      ) : (
        <button
          aria-label={`Quick view: ${title.name}`}
          className={className}
          onClick={() => openQuickView(title.name)}
          style={{ width, marginTop }}
          type="button"
        >
          {content}
        </button>
      )}
    </>
  );
}
