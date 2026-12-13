import type { CSSProperties } from "react";

type AvatarProps = {
  hue: number;
  size?: "small" | "large";
  className?: string;
};

export function Avatar({ hue, size = "large", className = "" }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 rounded-full ${size === "large" ? "size-16" : "size-12"} ${className}`}
      style={
        {
          backgroundImage: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${hue + 60} 60% 20%))`,
        } as CSSProperties
      }
    />
  );
}
