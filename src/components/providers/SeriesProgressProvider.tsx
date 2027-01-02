"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import type { SeriesDetails } from "@/lib/types/series";
import { getAiredEpisodeKeys } from "@/lib/utils/series";

type ProgressState = Record<string, ReadonlySet<string>>;

type SeriesProgressContextValue = {
  watchedEpisodes: (slug: string) => ReadonlySet<string>;
  toggleEpisode: (slug: string, season: number, episode: number) => void;
  toggleSeason: (details: SeriesDetails, season: number) => void;
  toggleSeries: (details: SeriesDetails) => void;
};

const SeriesProgressContext = createContext<SeriesProgressContextValue | null>(
  null,
);

export function SeriesProgressProvider({ children }: PropsWithChildren) {
  const [progress, setProgress] = useState<ProgressState>({});
  const { requireAuth } = usePrototypeState();

  const value = useMemo<SeriesProgressContextValue>(
    () => ({
      watchedEpisodes: (slug) => progress[slug] ?? new Set<string>(),
      toggleEpisode: (slug, season, episode) =>
        requireAuth("Track episodes in your watched history", () => {
          setProgress((current) => {
            const next = new Set(current[slug] ?? []);
            const key = `${season}:${episode}`;
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return { ...current, [slug]: next };
          });
        }),
      toggleSeason: (details, seasonNumber) =>
        requireAuth("Track seasons in your watched history", () => {
          const aired = getAiredEpisodeKeys(details).filter(
            (key) => Number(key.split(":")[0]) === seasonNumber,
          );
          setProgress((current) => {
            const next = new Set(current[details.slug] ?? []);
            const markWatched = aired.some((key) => !next.has(key));
            aired.forEach((key) =>
              markWatched ? next.add(key) : next.delete(key),
            );
            return { ...current, [details.slug]: next };
          });
        }),
      toggleSeries: (details) =>
        requireAuth("Track series in your watched history", () => {
          const aired = getAiredEpisodeKeys(details);
          setProgress((current) => {
            const next = new Set(current[details.slug] ?? []);
            const markWatched = aired.some((key) => !next.has(key));
            aired.forEach((key) =>
              markWatched ? next.add(key) : next.delete(key),
            );
            return { ...current, [details.slug]: next };
          });
        }),
    }),
    [progress, requireAuth],
  );

  return (
    <SeriesProgressContext.Provider value={value}>
      {children}
    </SeriesProgressContext.Provider>
  );
}

export function useSeriesProgress() {
  const context = useContext(SeriesProgressContext);
  if (!context)
    throw new Error(
      "useSeriesProgress must be used within SeriesProgressProvider",
    );
  return context;
}
