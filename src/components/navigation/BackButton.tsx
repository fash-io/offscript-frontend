"use client";

import { useSafeBack } from "@/components/providers/NavigationHistoryProvider";
import type { ReactNode } from "react";

export function BackButton({
  fallbackHref,
  className = "",
  children = "← Back",
}: {
  fallbackHref?: string;
  className?: string;
  children?: ReactNode;
}) {
  const goBack = useSafeBack();

  return (
    <button
      className={className}
      type="button"
      onClick={() => goBack(fallbackHref)}
    >
      {children}
    </button>
  );
}
