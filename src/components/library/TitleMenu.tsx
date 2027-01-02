"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export type MenuAction = { label: string; run: () => void };

/** Three-dot menu for one title. */
export function TitleMenu({
  name,
  actions,
}: {
  name: string;
  actions: MenuAction[];
}) {
  const [open, setOpen] = useState(false);
  // Where the menu opens, so it stays on screen.
  const [place, setPlace] = useState({ x: 0, up: false });
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const items = () => [
    ...(root.current?.querySelectorAll<HTMLButtonElement>(
      '[role="menuitem"]',
    ) ?? []),
  ];

  useEffect(() => {
    if (!open) return;
    items()[0]?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      setOpen(false);
    };
  }, [open]);

  const toggle = () => {
    const rect = button.current?.getBoundingClientRect();
    if (rect) {
      // Right-aligned to the button, then held inside the window.
      const width = document.documentElement.clientWidth;
      const left = Math.max(8, Math.min(rect.right - 230, width - 238));
      setPlace({
        x: left - rect.left,
        // Room for the items and the mobile navigation beneath.
        up: window.innerHeight - rect.bottom < actions.length * 44 + 80,
      });
    }
    setOpen((value) => !value);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return;
    if (event.key === "Escape") {
      setOpen(false);
      button.current?.focus();
    } else if (event.key === "Tab") setOpen(false);
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const list = items();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const index = list.indexOf(document.activeElement as HTMLButtonElement);
      list[(index + step + list.length) % list.length]?.focus();
    }
  };

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={button}
        type="button"
        aria-label={`Options for ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="grid size-11 place-items-center rounded-[3px] text-offscript-muted hover:bg-offscript-surface hover:text-offscript-text aria-expanded:bg-offscript-surface aria-expanded:text-offscript-text"
        onClick={toggle}
      >
        <svg aria-hidden="true" width="18" height="4" fill="currentColor">
          <circle cx="2" cy="2" r="2" />
          <circle cx="9" cy="2" r="2" />
          <circle cx="16" cy="2" r="2" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          aria-label={name}
          className={`absolute z-[60] flex w-[230px] flex-col border border-[#333] bg-offscript-surface py-1 shadow-[0_16px_40px_rgba(0,0,0,.4)] ${
            place.up ? "bottom-full" : "top-full"
          }`}
          style={{ left: place.x }}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role="menuitem"
              className="min-h-11 px-3.5 text-left text-sm text-offscript-text hover:bg-[#333]"
              onClick={() => {
                setOpen(false);
                action.run();
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
