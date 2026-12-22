"use client";

import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";

export type TitleAction = "watchlist" | "watching" | "watched" | "liked" | "disliked";

type PrototypeState = {
  titles: Record<TitleAction, ReadonlySet<string>>;
  following: ReadonlySet<string>;
  followedConversations: ReadonlySet<string>;
  followedCollections: ReadonlySet<string>;
  savedCollections: ReadonlySet<string>;
  loggedIn: boolean;
  setLoggedIn: (loggedIn: boolean) => void;
  toggleTitleAction: (slug: string, action: TitleAction) => void;
  toggleFollow: (username: string) => void;
  toggleConversationFollow: (conversationId: string) => void;
  toggleCollectionFollow: (slug: string) => void;
  toggleCollectionSave: (slug: string) => void;
};

const PrototypeStateContext = createContext<PrototypeState | null>(null);

export function PrototypeStateProvider({ children }: PropsWithChildren) {
  const [titles, setTitles] = useState<Record<TitleAction, ReadonlySet<string>>>({
    watchlist: new Set(),
    watching: new Set(),
    watched: new Set(),
    liked: new Set(),
    disliked: new Set(),
  });
  const [following, setFollowing] = useState<ReadonlySet<string>>(() => new Set());
  const [followedConversations, setFollowedConversations] =
    useState<ReadonlySet<string>>(() => new Set());
  const [followedCollections, setFollowedCollections] = useState<ReadonlySet<string>>(() => new Set());
  const [savedCollections, setSavedCollections] = useState<ReadonlySet<string>>(() => new Set());
  const [loggedIn, setLoggedIn] = useState(false);

  const value = useMemo<PrototypeState>(() => ({
    titles,
    following,
    followedConversations,
    followedCollections,
    savedCollections,
    loggedIn,
    setLoggedIn,
    toggleTitleAction: (slug, action) => {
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
        if (action === "liked" && actionSet.has(slug)) next.disliked.delete(slug);
        if (action === "disliked" && actionSet.has(slug)) next.liked.delete(slug);
        return next;
      });
    },
    toggleFollow: (username) => {
      setFollowing((current) => {
        const next = new Set(current);
        if (next.has(username)) next.delete(username);
        else next.add(username);
        return next;
      });
    },
    toggleConversationFollow: (conversationId) => {
      setFollowedConversations((current) => {
        const next = new Set(current);
        if (next.has(conversationId)) next.delete(conversationId);
        else next.add(conversationId);
        return next;
      });
    },
    toggleCollectionFollow: (slug) => {
      setFollowedCollections((current) => {
        const next = new Set(current);
        if (next.has(slug)) next.delete(slug);
        else next.add(slug);
        return next;
      });
    },
    toggleCollectionSave: (slug) => {
      setSavedCollections((current) => {
        const next = new Set(current);
        if (next.has(slug)) next.delete(slug);
        else next.add(slug);
        return next;
      });
    },
  }), [
    followedCollections,
    followedConversations,
    following,
    loggedIn,
    savedCollections,
    titles,
  ]);

  return <PrototypeStateContext.Provider value={value}>{children}</PrototypeStateContext.Provider>;
}

export function usePrototypeState() {
  const context = useContext(PrototypeStateContext);
  if (!context) throw new Error("usePrototypeState must be used within PrototypeStateProvider");
  return context;
}
