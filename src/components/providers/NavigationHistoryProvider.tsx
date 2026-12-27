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

export function NavigationHistoryProvider({
  children,
}: PropsWithChildren) {
  const pathname = usePathname();
  const router = useRouter();
  const history = useRef<{ current: string | null; previous: string | null }>({
    current: null,
    previous: null,
  });

  useEffect(() => {
    const currentHref = `${pathname}${window.location.search}`;
    if (history.current.current === currentHref) return;

    if (history.current.current) {
      history.current.previous = history.current.current;
    } else if (document.referrer) {
      const referrer = new URL(document.referrer);
      if (referrer.origin === window.location.origin) {
        history.current.previous = `${referrer.pathname}${referrer.search}`;
      }
    }

    history.current.current = currentHref;
  }, [pathname]);

  const goBack = useCallback<SafeBack>(
    (fallbackHref = routes.home) => {
      const currentHref = `${window.location.pathname}${window.location.search}`;
      const previousHref = history.current.previous;
      const fallback = isInternalHref(fallbackHref) ? fallbackHref : routes.home;
      const destination =
        previousHref &&
        previousHref !== currentHref &&
        isInternalHref(previousHref)
          ? previousHref
          : fallback;
      router.push(destination);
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
    throw new Error("useSafeBack must be used within NavigationHistoryProvider");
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
