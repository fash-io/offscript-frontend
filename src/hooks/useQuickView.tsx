"use client";

import { Title } from "@/lib/types/title";
import { createContext, useContext, useState, type ReactNode } from "react";

type QuickViewContextValue = {
  isOpen: boolean;
  selectedTitle: Title | null;
  openQuickView: (title: Title) => void;
  closeQuickView: () => void;
};

const QuickViewContext = createContext<QuickViewContextValue | null>(null);

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [selectedTitle, setSelectedTitle] = useState<Title | null>(null);

  return (
    <QuickViewContext.Provider
      value={{
        isOpen: selectedTitle !== null,
        selectedTitle,
        openQuickView: (title) => setSelectedTitle(title),
        closeQuickView: () => setSelectedTitle(null),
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
