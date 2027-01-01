import { allCollections } from "@/lib/data/collections";
import { genres, titleGenres } from "@/lib/data/genres";
import { industryPeople } from "@/lib/data/people";
import { series } from "@/lib/data/series";
import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

export type SubjectType = "film" | "series" | "person" | "franchise" | "collection" | "category";
/** `type:slug`, e.g. "film:nosferatu". */
export type SubjectRef = `${SubjectType}:${string}`;

export type Subject = {
  ref: SubjectRef;
  type: SubjectType;
  slug: string;
  name: string;
  detail: string;
  href?: string;
  title?: Title;
  /** Subjects worth offering as additional focus. Never attached automatically. */
  related: SubjectRef[];
};

export const subjectLabels: Record<SubjectType, string> = {
  film: "Film",
  series: "Series",
  person: "Person",
  franchise: "Franchise",
  collection: "Collection",
  category: "Category",
};

const map = new Map<SubjectRef, Subject>();

function add(type: SubjectType, name: string, extra: Partial<Subject> = {}) {
  const slug = extra.slug ?? slugify(name);
  const ref: SubjectRef = `${type}:${slug}`;
  map.set(ref, { ref, type, slug, name, detail: "", related: [], ...extra });
}

const person = (name: string): SubjectRef => `person:${slugify(name)}`;

export function titleRef(slug: string): SubjectRef {
  return series.some((show) => show.slug === slug) ? `series:${slug}` : `film:${slug}`;
}

// Real franchises. Ones with no catalogue titles can still be written about.
const franchises: [string, SubjectRef[]][] = [
  ["Dracula", ["film:nosferatu"]],
  ["Living Dead", ["film:night-of-the-living-dead"]],
  ["Sherlock Holmes", ["series:sherlock"]],
  ["The Dark Knight Trilogy", ["person:christopher-nolan", "person:christian-bale"]],
];

for (const title of titles) {
  const slug = slugify(title.name);
  const isSeries = title.kind === "Series";
  const show = series.find((item) => item.slug === slug);
  const people = isSeries
    ? [...(show?.placeholder ? [] : (show?.creators ?? [])), ...(show?.placeholder ? [] : (show?.cast.map((member) => member.name) ?? []))]
    : title.director.split(" & ");
  add(isSeries ? "series" : "film", title.name, {
    title,
    detail: isSeries ? `${title.year}${show?.placeholder ? " · placeholder" : ""}` : `${title.year} · ${title.director}`,
    href: `/${isSeries ? "series" : "film"}/${slug}`,
    related: people.map(person),
  });
}

for (const entry of industryPeople) {
  add("person", entry.name, {
    detail: entry.roles.slice(0, 2).join(", "),
    href: `/people/${slugify(entry.name)}`,
    related: entry.titleSlugs.map(titleRef),
  });
}

// Writable subjects that have no page in this prototype.
add("film", "Inception", { detail: "2010 · Christopher Nolan", related: [person("Christopher Nolan")] });
add("film", "Tenet", { detail: "2020 · Christopher Nolan", related: [person("Christopher Nolan")] });
add("person", "Christopher Nolan", { detail: "Director", related: ["film:tenet", "film:inception"] });
add("person", "Christian Bale", { detail: "Actor" });

for (const [name, related] of franchises) add("franchise", name, { related });

for (const collection of allCollections) {
  add("collection", collection.title, {
    slug: slugify(collection.title),
    detail: `${collection.titleSlugs.length} titles`,
    href: `/collections/${slugify(collection.title)}`,
    related: collection.titleSlugs.map(titleRef),
  });
}

for (const name of [...genres, "Animation"]) {
  add("category", name, {
    related: Object.keys(titleGenres)
      .filter((slug) => (titleGenres[slug] as string[]).includes(name))
      .map(titleRef),
  });
}

export const subjects = [...map.values()];

export const getSubject = (ref?: string | null) => (ref ? map.get(ref as SubjectRef) : undefined);

/** Every title a set of subjects points at, used to decide whether spoilers stay covered. */
export function titleSlugsFor(refs: readonly (SubjectRef | undefined)[]) {
  return [
    ...new Set(
      refs.flatMap((ref) => {
        const subject = getSubject(ref);
        if (!subject) return [];
        if (subject.type === "film" || subject.type === "series") return [subject.slug];
        if (subject.type === "franchise")
          return subject.related.filter((item) => !item.startsWith("person:")).map((item) => item.split(":")[1]);
        return [];
      }),
    ),
  ];
}

export type PublishContext = { primary?: SubjectRef; at?: { season: number; episode?: number } };

/** The subject implied by the page the composer was opened from. */
export function contextFromLocation({ pathname, search }: Location): PublishContext {
  const [section, slug, , season, , episode] = pathname.split("/").filter(Boolean);
  let ref: string | undefined;
  if (section === "film") ref = `film:${slug}`;
  else if (section === "series") ref = `series:${slug}`;
  else if (section === "discussions") ref = titleRef(slug);
  else if (section === "people") ref = `person:${slug}`;
  else if (section === "collections") ref = `collection:${slug}`;
  else if (section === "explore") {
    const genre = new URLSearchParams(search).get("genre");
    if (genre) ref = `category:${slugify(genre)}`;
  }
  const primary = getSubject(ref)?.ref;
  if (!primary) return {};
  return { primary, at: season ? { season: Number(season), episode: episode ? Number(episode) : undefined } : undefined };
}

export function subjectNames(primary?: SubjectRef, focus: SubjectRef[] = []) {
  return [primary, ...focus].map((ref) => getSubject(ref)?.name).filter(Boolean).join(" · ");
}
