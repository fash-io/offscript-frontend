import { Artwork } from "@/components/media/Artwork";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

/** Small overlapping covers: one on phones, three from tablet up. */
export function CollectionStack({ slugs }: { slugs: readonly string[] }) {
  return (
    <span className="flex w-11 sm:w-[84px]">
      {slugs.slice(0, 3).map((slug, index) => {
        const title = titles.find((item) => slugify(item.name) === slug);
        return title ? (
          <span
            className={`relative block aspect-[2/3] w-11 flex-none overflow-hidden border border-offscript-background ${
              index ? "-ml-6 max-sm:hidden" : ""
            }`}
            key={slug}
          >
            <Artwork title={title} />
          </span>
        ) : null;
      })}
    </span>
  );
}
