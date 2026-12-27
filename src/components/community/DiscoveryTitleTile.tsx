"use client";

import type { Title } from "@/lib/types/title";
import { Artwork } from "@/components/media/Artwork";
import { useQuickView } from "@/hooks/useQuickView";

type DiscoveryTitleTileProps = {
  title: Title;
  width: number | string;
  subtitle?: string;
  marginTop?: number;
  hideLabel?: boolean;
  muted?: boolean;
  variant?: "p" | "l" | "s";
  showPreview?: boolean;
};

export function DiscoveryTitleTile({
  title,
  width,
  subtitle,
  marginTop = 0,
  hideLabel = false,
  muted = false,
  variant,
  showPreview = true,
}: DiscoveryTitleTileProps) {
  const { openQuickView } = useQuickView();

  return (
    <>
      <button
        className="relative group block flex-none text-left no-underline [&_.artwork-surface]:mb-0 [&_.mono]:mt-1.5 [&_.mono]:block [&_.mono]:text-offscript-muted [&:hover_.mono]:text-offscript-lime [&:focus-visible_.mono]:text-offscript-lime"
        style={{ width, marginTop }}
        type="button"
        aria-label={`Quick view: ${title.name}`}
        onClick={() => openQuickView(title.name)}
      >
        <Artwork title={title} variant={variant ?? title.shape} muted={muted} />
        {!hideLabel && (
          <span className="mono text-[11px]">
            {subtitle ??
              `${title.name}${title.kind === "Series" ? " · TV" : ""}`}
          </span>
        )}
      </button>
    </>
  );
}
