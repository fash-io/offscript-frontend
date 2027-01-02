// Shared by the Search page and the Search popup, so both rank results alike.
import { communityPeople } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { allCollections } from "@/lib/data/collections";
import { titleGenres } from "@/lib/data/genres";
import { industryPeople } from "@/lib/data/people";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

export type Section =
  | "Movies"
  | "TV Shows"
  | "Members"
  | "Industry People"
  | "Conversations"
  | "Collections";

/**
 * Matches for the query, most relevant first: the whole name, then the start of
 * the name or of a word in it, then anywhere in it, then the other details.
 * `weight` settles ties.
 */
function rank<T>(
  items: readonly T[],
  query: string,
  names: (item: T) => (string | undefined)[],
  details: (item: T) => (string | undefined)[],
  weight: (item: T) => number = () => 0,
) {
  const score = (item: T) => {
    const values = names(item).map((value) => value?.toLowerCase() ?? "");
    if (values.some((value) => value === query)) return 5;
    if (values.some((value) => value.startsWith(query))) return 4;
    if (values.some((value) => value.split(/\W+/).some((word) => word.startsWith(query)))) return 3;
    if (values.some((value) => value.includes(query))) return 2;
    return details(item).some((value) => value?.toLowerCase().includes(query)) ? 1 : 0;
  };
  return items
    .map((item) => ({ item, score: score(item), weight: weight(item) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.weight - a.weight)
    .map((entry) => entry.item);
}

export const titleOf = (slug: string) =>
  titles.find((item) => slugify(item.name) === slug);

export function search(query: string) {
  const genresOf = (name: string) => {
    const slug = slugify(name);
    return series.find((item) => item.slug === slug)?.genres ?? titleGenres[slug] ?? [];
  };
  const matchingTitles = rank(
    titles,
    query,
    (title) => [title.name],
    (title) => [title.kind, title.synopsis, title.director, title.country, title.language, genresOf(title.name).join(" ")],
  );
  return {
    movies: matchingTitles.filter((title) => title.kind === "Film"),
    shows: matchingTitles.filter((title) => title.kind === "Series"),
    members: rank(communityPeople, query, (p) => [p.name, p.username], (p) => [p.bio, ...p.genres]),
    industry: rank(industryPeople, query, (p) => [p.name], (p) => [...p.roles]),
    conversations: rank(
      allConversations,
      query,
      (c) => [c.headline],
      (c) => [c.username, titleOf(c.titleSlug)?.name],
      // Spoiler threads follow readable ones, since their headlines are hidden.
      (c) => (c.spoiler ? 0 : 1_000_000) + c.replies,
    ),
    collections: rank(allCollections, query, (c) => [c.title], (c) => [c.description, c.username]),
  };
}
