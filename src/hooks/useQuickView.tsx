"use client";

import { slugify } from "@/lib/utils/slug";
import { createContext, useContext, useState, type ReactNode } from "react";

type QuickViewContextValue = {
  slug: string | null;
  openQuickView: (title: string) => void;
  closeQuickView: () => void;
};

const QuickViewContext = createContext<QuickViewContextValue | null>(null);

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);

  return (
    <QuickViewContext.Provider
      value={{
        slug,
        openQuickView: (name) => setSlug(slugify(name)),
        closeQuickView: () => setSlug(null),
      }}
    >
      {children}
    </QuickViewContext.Provider>
  );
}

export function useQuickView() {
  const ctx = useContext(QuickViewContext);
  if (!ctx) {
    throw new Error("useQuickView must be used inside QuickViewProvider");
  }
  return ctx;
}
