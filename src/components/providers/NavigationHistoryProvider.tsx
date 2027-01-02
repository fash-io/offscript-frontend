"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type PropsWithChildren,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { routes } from "@/lib/constants/routes";

type SafeBack = (fallbackHref?: string) => void;
const NavigationHistoryContext = createContext<SafeBack | null>(null);

export function NavigationHistoryProvider({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  // How many in-app entries sit behind the current one. It is also stamped on
  // each history entry, so it stays right after Back, Forward and reload.
  const depth = useRef<number | null>(null);

  useEffect(() => {
    const stamped = window.history.state?.offscriptDepth;
    const next =
      typeof stamped === "number"
        ? stamped
        : depth.current !== null
          ? depth.current + 1
          : document.referrer.startsWith(`${window.location.origin}/`) &&
              window.history.length > 1
            ? 1
            : 0;
    depth.current = next;
    window.history.replaceState(
      { ...window.history.state, offscriptDepth: next },
      "",
    );
  }, [pathname]);

  const goBack = useCallback<SafeBack>(
    (fallbackHref = routes.home) => {
      // A real Back restores the page as it was left, scroll included.
      if ((window.history.state?.offscriptDepth ?? depth.current) > 0) {
        router.back();
        return;
      }
      router.replace(isInternalHref(fallbackHref) ? fallbackHref : routes.home);
    },
    [router],
  );

  return (
    <NavigationHistoryContext.Provider value={goBack}>
      {children}
    </NavigationHistoryContext.Provider>
  );
}

export function useSafeBack() {
  const goBack = useContext(NavigationHistoryContext);
  if (!goBack) {
    throw new Error(
      "useSafeBack must be used within NavigationHistoryProvider",
    );
  }
  return goBack;
}

function isInternalHref(href: string) {
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  try {
    return new URL(href).origin === window.location.origin;
  } catch {
    return false;
  }
}
