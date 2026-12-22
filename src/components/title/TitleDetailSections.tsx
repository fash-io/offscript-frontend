import type { PropsWithChildren } from "react";

export function TitleDetailSections({ children }: PropsWithChildren) {
  return (
    <div className="mx-auto grid max-w-[1100px] gap-[clamp(64px,9vw,120px)] px-page-gutter pb-[120px] pt-[clamp(48px,8vw,96px)] max-md:gap-14">
      {children}
    </div>
  );
}
