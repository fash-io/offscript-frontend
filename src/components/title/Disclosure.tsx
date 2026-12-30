"use client";

import { useId, useState, type ReactNode } from "react";

export function Disclosure({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mt-6">
      <button
        aria-controls={id}
        aria-expanded={open}
        className="min-h-11 border-b-2 border-offscript-lime text-[15px] font-semibold"
        type="button"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? `Hide ${label.toLowerCase()}` : label}
      </button>
      <div className="mt-4" hidden={!open} id={id}>
        {children}
      </div>
    </div>
  );
}
