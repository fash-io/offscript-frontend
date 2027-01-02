"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { AuthDialog } from "@/components/overlays/AuthDialog";

export type TitleAction =
  | "watchlist"
  | "watching"
  | "watched"
  | "liked"
  | "disliked";
export type ThemePreference = "dark" | "light" | "system";
export type PreviewState = "live" | "loading" | "empty" | "error";
export type PreviewEmptyState = "library" | "notifications";

type PrototypeState = {
  titles: Record<TitleAction, ReadonlySet<string>>;
  following: ReadonlySet<string>;
  followedConversations: ReadonlySet<string>;
  followedCollections: ReadonlySet<string>;
  followedEntities: ReadonlySet<string>;
  toggleEntityFollow: (id: string) => void;
  savedCollections: ReadonlySet<string>;
  myBest: ReadonlyArray<string>;
  loggedIn: boolean;
  theme: ThemePreference;
  previewState: PreviewState;
  previewEmpty: Readonly<Record<PreviewEmptyState, boolean>>;
  setLoggedIn: (loggedIn: boolean) => void;
  setTheme: (theme: ThemePreference) => void;
  setMyBest: (slugs: string[]) => void;
  setPreviewState: (state: PreviewState) => void;
  togglePreviewEmpty: (state: PreviewEmptyState) => void;
  requireAuth: (reason: string, action?: () => void) => boolean;
  openAuthPrompt: (reason: string) => void;
  toggleTitleAction: (slug: string, action: TitleAction) => void;
  toggleFollow: (username: string) => void;
  toggleConversationFollow: (conversationId: string) => void;
  toggleCollectionFollow: (slug: string) => void;
  toggleCollectionSave: (slug: string) => void;
};

const PrototypeStateContext = createContext<PrototypeState | null>(null);

export function PrototypeStateProvider({ children }: PropsWithChildren) {
  const [titles, setTitles] = useState<
    Record<TitleAction, ReadonlySet<string>>
  >({
    watchlist: new Set(),
    watching: new Set(),
    watched: new Set(),
    liked: new Set(),
    disliked: new Set(),
  });
  // Sample follows so the prototype's Following feed has something to show.
  const [following, setFollowing] = useState<ReadonlySet<string>>(
    () => new Set(["maro.k", "sade.s"]),
  );
  const [followedEntities, setFollowedEntities] = useState<ReadonlySet<string>>(
    () => new Set(["ines-marlowe", "salt-road", "night-shift"]),
  );
  const [followedConversations, setFollowedConversations] = useState<
    ReadonlySet<string>
  >(() => new Set(["phantom-tragic"]));
  const [followedCollections, setFollowedCollections] = useState<
    ReadonlySet<string>
  >(() => new Set());
  // Sample saves so the Library has collections to browse.
  const [savedCollections, setSavedCollections] = useState<ReadonlySet<string>>(
    () =>
      new Set([
        "the-slow-burn-shelf",
        "rainy-day-slow-cinema",
        "films-that-end-too-early",
        "quiet-films-loud-feelings",
      ]),
  );
  const [myBest, setMyBest] = useState<string[]>([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [theme, setTheme] = useState<ThemePreference>("dark");
  const [previewState, setPreviewState] = useState<PreviewState>("live");
  const [previewEmpty, setPreviewEmpty] = useState<
    Readonly<Record<PreviewEmptyState, boolean>>
  >({ library: false, notifications: false });
  const [authReason, setAuthReason] = useState<string | null>(null);
  const pendingAuthAction = useRef<(() => void) | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const applyTheme = () => {
      const resolvedTheme =
        theme === "system" ? (media.matches ? "light" : "dark") : theme;
      document.documentElement.dataset.theme = resolvedTheme;
      document.documentElement.style.colorScheme = resolvedTheme;
    };

    applyTheme();
    if (theme !== "system") return;
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  const requireAuth = useCallback(
    (reason: string, action?: () => void) => {
      if (loggedIn) {
        action?.();
        return true;
      }
      pendingAuthAction.current = action ?? null;
      setAuthReason(reason);
      return false;
    },
    [loggedIn],
  );
  const closeAuth = useCallback(() => {
    pendingAuthAction.current = null;
    setAuthReason(null);
  }, []);
  const openAuthPrompt = useCallback((reason: string) => {
    pendingAuthAction.current = null;
    setAuthReason(reason);
  }, []);
  const completeAuth = useCallback(() => {
    setLoggedIn(true);
    setAuthReason(null);
    const pending = pendingAuthAction.current;
    pendingAuthAction.current = null;
    pending?.();
  }, []);

  const value = useMemo<PrototypeState>(
    () => ({
      titles,
      following,
      followedConversations,
      followedCollections,
      followedEntities,
      toggleEntityFollow: (id) =>
        requireAuth("Follow this to see its updates", () => {
          setFollowedEntities((current) => {
            const next = new Set(current);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
          });
        }),
      savedCollections,
      myBest,
      loggedIn,
      theme,
      previewState,
      previewEmpty,
      setLoggedIn,
      setTheme,
      setMyBest,
      setPreviewState,
      togglePreviewEmpty: (state) =>
        setPreviewEmpty((current) => ({
          ...current,
          [state]: !current[state],
        })),
      requireAuth,
      openAuthPrompt,
      toggleTitleAction: (slug, action) =>
        requireAuth("Save this title to your account", () => {
          setTitles((current) => {
            const next: Record<TitleAction, Set<string>> = {
              watchlist: new Set(current.watchlist),
              watching: new Set(current.watching),
              watched: new Set(current.watched),
              liked: new Set(current.liked),
              disliked: new Set(current.disliked),
            };
            const actionSet = next[action];
            if (actionSet.has(slug)) actionSet.delete(slug);
            else actionSet.add(slug);
            // A watched title leaves the queues; reactions are left alone.
            if (action === "watched" && actionSet.has(slug)) {
              next.watchlist.delete(slug);
              next.watching.delete(slug);
            }
            if (action === "liked" && actionSet.has(slug))
              next.disliked.delete(slug);
            if (action === "disliked" && actionSet.has(slug))
              next.liked.delete(slug);
            return next;
          });
        }),
      toggleFollow: (username) =>
        requireAuth("Follow people to shape your feed", () => {
          setFollowing((current) => {
            const next = new Set(current);
            if (next.has(username)) next.delete(username);
            else next.add(username);
            return next;
          });
        }),
      toggleConversationFollow: (conversationId) =>
        requireAuth("Follow this conversation to keep up with replies", () => {
          setFollowedConversations((current) => {
            const next = new Set(current);
            if (next.has(conversationId)) next.delete(conversationId);
            else next.add(conversationId);
            return next;
          });
        }),
      toggleCollectionFollow: (slug) =>
        requireAuth("Follow collections to keep them in your Library", () => {
          setFollowedCollections((current) => {
            const next = new Set(current);
            if (next.has(slug)) next.delete(slug);
            else next.add(slug);
            return next;
          });
        }),
      toggleCollectionSave: (slug) =>
        requireAuth("Save collections to your Library", () => {
          setSavedCollections((current) => {
            const next = new Set(current);
            if (next.has(slug)) next.delete(slug);
            else next.add(slug);
            return next;
          });
        }),
    }),
    [
      followedEntities,
      followedCollections,
      followedConversations,
      following,
      loggedIn,
      myBest,
      openAuthPrompt,
      previewEmpty,
      previewState,
      requireAuth,
      savedCollections,
      theme,
      titles,
    ],
  );

  return (
    <PrototypeStateContext.Provider value={value}>
      {children}
      {authReason && (
        <AuthDialog
          mode="join"
          reason={authReason}
          onClose={closeAuth}
          onSuccess={completeAuth}
        />
      )}
    </PrototypeStateContext.Provider>
  );
}

export function usePrototypeState() {
  const context = useContext(PrototypeStateContext);
  if (!context)
    throw new Error(
      "usePrototypeState must be used within PrototypeStateProvider",
    );
  return context;
}
