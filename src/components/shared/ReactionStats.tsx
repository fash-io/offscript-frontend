import type { ReactNode } from "react";

type ReactionStatsProps = {
  percentage: number;
  total: number;
  middle: ReactNode;
  compact?: boolean;
};

export function ReactionStats({
  percentage,
  total,
  middle,
  compact = false,
}: ReactionStatsProps) {
  if (compact) {
    return (
      <div className="my-5 grid grid-cols-3 items-end gap-2 gap-y-6 max-md:gap-x-7 max-md:gap-y-[18px]">
        <div className="grid gap-2 text-sm">
          <p className="m-0 font-display text-[clamp(34px,7vw,80px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(34px,10vw,50px)]">
            {percentage}%
          </p>
          <span className="mono">liked it</span>
        </div>
        <div className="grid gap-2 text-sm">{middle}</div>
        <div className="grid gap-2 text-sm">
          <p className="m-0 font-display text-[clamp(34px,7vw,80px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(34px,10vw,50px)]">
            {total}
          </p>
          <span className="mono">people reacted</span>
        </div>
      </div>
    );
  }

  return (
    <div className="my-5 flex flex-wrap items-end gap-x-[clamp(24px,6vw,96px)] gap-y-6 max-md:gap-x-7 max-md:gap-y-[18px]">
      <div className="grid gap-2">
        <p className="m-0 font-display text-[clamp(56px,10vw,132px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(44px,15vw,72px)]">
          {percentage}%
        </p>
        <span className="mono">liked it</span>
      </div>
      <div className="grid gap-2">{middle}</div>
      <div className="grid gap-2">
        <p className="m-0 font-display text-[clamp(56px,10vw,132px)] font-black leading-[.85] [font-stretch:62%] max-md:text-[clamp(44px,15vw,72px)]">
          {total}
        </p>
        <span className="mono">people reacted</span>
      </div>
    </div>
  );
}
