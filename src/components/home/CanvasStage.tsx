import type { CSSProperties, PropsWithChildren } from "react";

type CanvasStageProps = PropsWithChildren<{
  height: string;
  hero?: boolean;
}>;

export function CanvasStage({
  height,
  hero = false,
  children,
}: CanvasStageProps) {
  return (
    <div
      className={`relative h-[var(--canvas-height)] max-md:grid max-md:h-auto max-md:grid-cols-6 max-md:gap-[14px] max-md:px-4 max-md:pb-10 ${hero ? "max-md:pt-[84px]" : "max-md:pt-5"}`}
      style={{ "--canvas-height": height } as CSSProperties}
    >
      {children}
    </div>
  );
}
