import type { ReactNode } from "react";
import { TitleHero } from "@/components/title/TitleHero";
import type { SeriesDetails } from "@/lib/types/series";
import type { Title } from "@/lib/types/title";

type SeriesHeroProps = {
  title: Title;
  details: SeriesDetails;
  heading: string;
  meta: ReactNode;
  actions?: ReactNode;
  imageVariant?: "p" | "l";
  artworkLabel?: string;
  artworkSubtitle?: string;
  headingSize?: string;
  headingLength?: number;
};

export function SeriesHero({
  title,
  details,
  heading,
  meta,
  actions,
  imageVariant,
  artworkLabel,
  artworkSubtitle,
  headingSize,
  headingLength,
}: SeriesHeroProps) {
  return (
    <TitleHero
      title={title}
      heading={heading}
      meta={meta}
      actions={actions}
      imageVariant={imageVariant}
      artworkLabel={artworkLabel}
      artworkSubtitle={artworkSubtitle}
      headingSize={headingSize}
      headingLength={headingLength}
      placeholderDescription={
        details.placeholder
          ? "Placeholder series. Episodes, cast and credits are invented for the prototype."
          : undefined
      }
    />
  );
}
