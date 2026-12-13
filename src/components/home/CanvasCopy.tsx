import type { CSSProperties, PropsWithChildren } from "react";

type CanvasCopyProps = PropsWithChildren<{
  x: number;
  y: number;
  rotation?: string;
  revealAt?: string;
  interactive?: boolean;
  className?: string;
  mobileHidden?: boolean;
  desktopHidden?: boolean;
}>;

export function CanvasCopy({
  x,
  y,
  rotation = "0deg",
  revealAt,
  interactive = false,
  className = "",
  children,
  mobileHidden = false,
  desktopHidden = false,
}: CanvasCopyProps) {
  return (
    <div
      className={`${mobileHidden && "max-md:hidden"} ${desktopHidden && "md:hidden"} absolute left-[var(--x)] top-[var(--y)] z-[3] w-max pointer-events-none rotate-[var(--r)] max-md:relative max-md:left-auto max-md:top-auto max-md:w-auto max-md:col-span-full max-md:rotate-0 ${interactive ? "[&>*]:pointer-events-auto" : ""} ${revealAt ? "scroll-reveal" : ""} ${className}`}
      data-s={revealAt}
      style={
        { "--x": `${x}%`, "--y": `${y}%`, "--r": rotation } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
