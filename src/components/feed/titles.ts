import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

export const findTitle = (slug: string) => titles.find((title) => slugify(title.name) === slug);
export const titleHref = (title: Title) => `/${title.kind === "Series" ? "series" : "film"}/${slugify(title.name)}`;
