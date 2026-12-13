import type { ComponentPropsWithoutRef, ElementType } from "react";

type LeadTextProps<T extends ElementType> = {
  as?: T;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

export function LeadText<T extends ElementType = "p">({
  as,
  className = "",
  ...props
}: LeadTextProps<T>) {
  const Element = as ?? "p";

  return (
    <Element
      {...props}
      className={`m-0 mb-[10px] font-sans text-xl font-medium italic leading-[1.3] ${className}`}
    />
  );
}
