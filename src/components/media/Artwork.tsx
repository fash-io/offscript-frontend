"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Title } from "@/lib/types/title";
import { artworkFor } from "@/lib/utils/artwork";

type ArtworkProps = {
  title: Title;
  variant?: "p" | "l" | "s";
  large?: boolean;
  label?: string;
  subtitle?: string;
  muted?: boolean;
  background?: boolean;
  preferStill?: boolean;
};

export function Artwork({
  title,
  variant = "p",
  large = false,
  label = title.name,
  subtitle,
  muted = false,
  background = false,
  preferStill = false,
}: ArtworkProps) {
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void artworkFor(title, preferStill)
      .then((url) => {
        if (active) setImage(url);
      })
      .catch((error: unknown) => {
        if (active)
          console.warn(`Artwork unavailable for ${title.name}`, error);
      });
    return () => {
      active = false;
    };
  }, [preferStill, title]);

  return (
    <span
      className={`artwork-surface relative block w-full overflow-hidden transition-transform duration-500 [transition-timing-function:cubic-bezier(0.2,0.7,0.2,1)] ${variant === "l" ? "artwork-landscape" : ""} ${large ? "artwork-large" : ""} ${background ? "h-full" : ""} ${image ? "artwork-has-image" : ""} ${muted ? "brightness-[.60] contrast-[1.05] transition-[filter] group-hover:filter-none" : ""}`}
      style={
        {
          "--h": title.hue,
          aspectRatio: background
            ? "auto"
            : variant === "l"
              ? "16/10"
              : variant === "s"
                ? "1/1"
                : "2/3",
        } as React.CSSProperties
      }
    >
      {!background && (
        <b
          className={`artwork-title absolute bottom-[7cqw] left-[7cqw] right-[7cqw] z-[2] font-display text-[13cqw] font-black uppercase leading-[.86] text-[#f4f0e8] [font-stretch:62%] [overflow-wrap:anywhere] ${variant === "l" ? "text-[11cqw]" : ""}`}
        >
          {label}
          {subtitle && <small className="block">{subtitle}</small>}
        </b>
      )}
      {image && (
        <Image
          className="absolute inset-0 z-[1] h-full w-full object-cover"
          src={image}
          alt=""
          fill
          sizes="100vw"
          unoptimized
        />
      )}
    </span>
  );
}
