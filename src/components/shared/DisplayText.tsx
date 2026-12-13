import type { ComponentPropsWithoutRef, ElementType } from "react";

type DisplayTextProps<T extends ElementType> = {
  as?: T;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

export function DisplayText<T extends ElementType = "span">({
  as,
  className = "",
  ...props
}: DisplayTextProps<T>) {
  const Element = as ?? "span";

  return (
    <Element
      {...props}
      className={`m-0 font-display font-black uppercase leading-[.82] tracking-[-.01em] [font-stretch:62%] ${className}`}
    />
  );
}
