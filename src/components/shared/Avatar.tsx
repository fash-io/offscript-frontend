import type { CSSProperties } from "react";

type AvatarProps = {
  hue: number;
  size?: "small" | "medium" | "large";
  className?: string;
  initials?: string;
};

export function Avatar({
  hue,
  size = "large",
  className = "",
  initials,
}: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-semibold text-offscript-text ${size === "large" ? "size-16 text-base" : size === "medium" ? "size-[52px] text-sm" : "size-12 text-xs"} ${className}`}
      style={
        {
          backgroundImage: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${hue + 60} 60% 20%))`,
        } as CSSProperties
      }
    >
      {initials}
    </span>
  );
}
