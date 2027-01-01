"use client";

import { useEffect, useState } from "react";

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setVisible(window.scrollY > 600);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  if (!visible) return null;

  return (
    <button
      className="fixed bottom-[calc(78px+env(safe-area-inset-bottom,0px))] right-4 z-[48] min-[901px]:!bottom-24 min-[901px]:!right-7 max-[900px]:bottom-[calc(144px+env(safe-area-inset-bottom,0px))] rounded-full border border-[#555] bg-offscript-background px-3 py-2 font-mono text-[11px] text-offscript-muted shadow-[0_8px_24px_rgba(0,0,0,.35)] hover:border-offscript-lime hover:text-offscript-lime"
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      ↑ Top
    </button>
  );
}
