import type { ComponentPropsWithoutRef } from "react";

type AccentButtonProps = ComponentPropsWithoutRef<"button"> & {
  square?: boolean;
  size?: "default" | "large";
};

export function AccentButton({
  className = "",
  square = false,
  size = "default",
  type = "button",
  ...props
}: AccentButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`${square ? "rounded-[3px]" : "rounded-full"} bg-offscript-lime ${
        size === "large" ? "px-7 py-4 text-lg" : "px-4 py-[9px] text-sm"
      } font-semibold text-offscript-background ${className}`}
    />
  );
}
