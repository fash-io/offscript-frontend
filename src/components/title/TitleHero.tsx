"use client";

import { useId, useLayoutEffect } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Artwork } from "@/components/media/Artwork";
import { DisplayText } from "@/components/shared/DisplayText";
import type { Title } from "@/lib/types/title";

type TitleHeroProps = {
  title: Title;
  heading: string;
  meta: ReactNode;
  actions?: ReactNode;
  imageVariant?: "p" | "l";
  artworkLabel?: string;
  artworkSubtitle?: string;
  headingSize?: string;
  headingClassName?: string;
  metaClassName?: string;
  placeholderDescription?: string;
};

export function TitleHero({
  title,
  heading,
  meta,
  actions,
  imageVariant = "p",
  artworkLabel = title.name,
  artworkSubtitle,
  headingSize = "min(14vw, 200px)",
  headingClassName = "",
  metaClassName = "",
  placeholderDescription,
}: TitleHeroProps) {
  const mobileHeadingSize = "17vw";

  const headingId = useId();

  // Full size by default. Shrink when a word is wider than the page, or the
  // title would run past three lines.
  useLayoutEffect(() => {
    const element = document.getElementById(headingId);
    if (!element) return;

    const fit = () => {
      element.style.setProperty("--heading-fit-scale", "1");
      const available = element.clientWidth;
      // At min-content, the box is exactly as wide as the longest word.
      element.style.width = "min-content";
      const longestWord = element.scrollWidth;
      element.style.width = "";
      // 0.99 leaves a hair of room for rounding.
      let scale =
        longestWord > available ? (available / longestWord) * 0.99 : 1;
      element.style.setProperty("--heading-fit-scale", String(scale));
      // Measured, not guessed from character count: keep it to three lines.
      const lines = () =>
        element.offsetHeight / parseFloat(getComputedStyle(element).lineHeight);
      while (lines() > 3.2 && scale > 0.5) {
        scale *= 0.92;
        element.style.setProperty("--heading-fit-scale", String(scale));
      }
    };

    fit();
    document.fonts.ready.then(fit);
    const section = element.closest("section");
    const observer = new ResizeObserver(fit);
    if (section) observer.observe(section);
    return () => observer.disconnect();
  }, [heading, headingId]);

  return (
    <section className="relative isolate grid min-h-[calc(100svh-60px)] grid-cols-[repeat(12,minmax(0,1fr))] grid-rows-[1fr_auto_auto] overflow-hidden px-page-gutter pb-8 max-md:min-h-0 max-md:grid-rows-[auto_auto_auto_auto] max-md:pb-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(circle at 75% 30%, hsl(${title.hue} 60% 30% / .55), transparent 60%)`,
        }}
      />
      <div
        className="pointer-events-none absolute -inset-[10%] -z-[1] overflow-hidden opacity-[.28] blur-[46px] saturate-[1.2]"
        aria-hidden="true"
      >
        <Artwork title={title} variant="l" background />
      </div>
      <div
        className={`row-start-1 mt-[clamp(24px,5vw,64px)] self-start max-lg:col-start-7 max-lg:col-end-12 max-md:col-start-4 max-md:col-end-12 max-md:row-start-1 max-md:mt-5 max-md:w-auto max-md:max-w-[300px] ${
          imageVariant === "l"
            ? "col-start-7 col-end-12 max-md:col-span-full max-md:max-w-none"
            : "col-start-8 col-end-11"
        }`}
      >
        <Artwork
          title={title}
          variant={"p"}
          label={artworkLabel}
          subtitle={artworkSubtitle}
        />
      </div>
      <DisplayText
        as="h1"
        id={headingId}
        className={`col-start-1 ${imageVariant === "l" ? "col-end-7" : "col-end-8 max-lg:col-end-7"} max-md:col-span-full row-start-1 z-[2] mb-[-.04em] min-w-0 break-words self-end text-[length:calc(var(--desktop-heading-size)*var(--heading-fit-scale,1))] [text-shadow:0_4px_40px_rgba(10,10,10,.6)] max-md:row-start-2 max-md:mt-[-.18em] max-md:text-[length:calc(var(--mobile-heading-size)*var(--heading-fit-scale,1))] ${headingClassName}`}
        style={
          {
            "--desktop-heading-size": headingSize,
            "--mobile-heading-size": mobileHeadingSize,
          } as CSSProperties
        }
      >
        {heading}
      </DisplayText>
      <div
        className={`col-start-1 col-end-8 row-start-2 max-md:col-span-full max-md:row-start-3 max-md:mt-4 ${metaClassName || "mt-7"}`}
      >
        {meta}
      </div>
      {actions && (
        <div className="col-span-full row-start-3 mt-5 max-md:row-start-4">
          {actions}
        </div>
      )}
      {placeholderDescription && (
        <span className="sr-only">{placeholderDescription}</span>
      )}
    </section>
  );
}
