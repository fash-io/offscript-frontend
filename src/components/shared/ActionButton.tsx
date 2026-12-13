import type { ComponentPropsWithoutRef } from "react";

type ActionButtonProps = ComponentPropsWithoutRef<"button"> & {
  active?: boolean;
};

export function ActionButton({
  active = false,
  className = "",
  type = "button",
  ...props
}: ActionButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`rounded-[3px] border px-4 py-[6px] font-sans text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-offscript-lime bg-offscript-lime text-[#171717]"
          : "border-[#4a4a4a] text-offscript-text"
      } ${className}`}
    />
  );
}
