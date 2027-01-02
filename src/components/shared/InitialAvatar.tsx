import type { CSSProperties } from "react";

type InitialAvatarProps = {
  hue: number;
  initials: string;
  large?: boolean;
};

export function InitialAvatar({
  hue,
  initials,
  large = false,
}: InitialAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${large ? "size-14 text-sm" : "size-10 text-xs"}`}
      style={
        {
          backgroundImage: `linear-gradient(135deg, hsl(${hue} 50% 40%), hsl(${hue + 50} 40% 18%))`,
        } as CSSProperties
      }
    >
      {initials}
    </span>
  );
}
