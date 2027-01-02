import { filmCollections } from "@/lib/data/community";
import type { FilmCollection } from "@/lib/types/social";
import { editorialCollections } from "@/lib/data/editorial";

export const allCollections = [...editorialCollections, ...filmCollections];

/** Sample collections belonging to the prototype member, newest first. */
export const myCollections: FilmCollection[] = [
  {
    title: "Watch With Mum",
    username: "you",
    description: "Easy ones for a Sunday.",
    titleSlugs: ["the-kid", "the-gold-rush", "his-girl-friday"],
  },
  {
    title: "Night Shift Noir",
    username: "you",
    description: "Short, dark and done before sunrise.",
    titleSlugs: ["detour", "d-o-a", "charade"],
  },
  {
    title: "Faces Without Words",
    username: "you",
    description: "Silent performances worth studying.",
    titleSlugs: ["the-passion-of-joan-of-arc", "nosferatu", "metropolis", "faust"],
  },
];

// Sample dates, used only to order collections.
const updated: Record<string, string> = {
  "The Slow Burn Shelf": "2026-11-18",
  "Quiet Films, Loud Feelings": "2026-12-28",
  "Whodunnit, Across Formats": "2026-10-02",
  "Rainy-day slow cinema": "2026-12-14",
  "Films that end too early": "2026-09-21",
  "Sitcoms to fall asleep to": "2026-11-30",
  "Watch With Mum": "2026-12-20",
  "Night Shift Noir": "2026-08-09",
  "Faces Without Words": "2026-12-31",
};
export const collectionUpdated = (collection: FilmCollection) =>
  updated[collection.title] ?? "";
