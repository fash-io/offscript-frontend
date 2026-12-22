import type { PropsWithChildren } from "react";

export function PageShell({
  children,
  className = "",
}: PropsWithChildren<{ className?: string }>) {
  return (
    <main
      className={`mx-auto min-h-[80vh] max-w-[1180px] px-[clamp(16px,4vw,48px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4 max-md:pb-[120px] ${className}`}
    >
      {children}
    </main>
  );
}
