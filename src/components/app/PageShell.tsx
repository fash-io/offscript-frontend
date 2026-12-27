import type { PropsWithChildren } from "react";

export function PageShell({
  children,
  className = "",
  ...props
}: PropsWithChildren<
  { className?: string } & Pick<
    React.ComponentPropsWithoutRef<"main">,
    "aria-busy" | "aria-label"
  >
>) {
  return (
    <main
      {...props}
      className={`mx-auto min-h-[80vh] max-w-content px-page-gutter pb-[120px] pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:pb-[120px] ${className}`}
    >
      {children}
    </main>
  );
}
