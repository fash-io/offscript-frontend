"use client";

type TabListProps<T extends string> = {
  items: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  variant?: "display" | "compact";
  className?: string;
};

export function TabList<T extends string>({
  items,
  value,
  onChange,
  label,
  variant = "display",
  className = "",
}: TabListProps<T>) {
  const display =
    variant === "compact"
      ? "border-b-[3px] px-0 py-2 font-display text-[26px] font-black uppercase [font-stretch:62%]"
      : "shrink-0 border-b-[3px] px-0 py-2 font-display text-[clamp(26px,4.2vw,46px)] max-[350px]:text-[22px] font-black uppercase leading-none [font-stretch:62%]";

  return (
    <div
      aria-label={label}
      className={`flex ${className}`}
      role="tablist"
    >
      {items.map((item) => (
        <button
          aria-selected={value === item}
          className={`${display} ${
            value === item
              ? "border-offscript-lime text-offscript-text"
              : "border-transparent text-offscript-muted"
          }`}
          key={item}
          role="tab"
          type="button"
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
