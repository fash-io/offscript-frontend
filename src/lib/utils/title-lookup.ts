import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

export function getTitleBySlug(slug: string | null) {
  return titles.find((title) => slugify(title.name) === slug);
}
