import Link from "next/link";
import { Artwork } from "@/components/media/Artwork";
import { routes } from "@/lib/constants/routes";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

export function TitleTile({
  title,
  width = 112,
}: {
  title: Title;
  width?: number;
}) {
  const href =
    title.kind === "Film"
      ? routes.film(slugify(title.name))
      : routes.series(slugify(title.name));
  return (
    <Link
      className="block flex-none text-left no-underline [&_.artwork-surface]:mb-2 [&:hover_.mono]:text-offscript-lime"
      href={href}
      style={{ width }}
    >
      <Artwork title={title} variant={title.shape} />
      <span className="block font-mono text-[11px] text-offscript-muted">
        {title.name}
        {title.kind === "Series" ? " · TV" : ""}
      </span>
    </Link>
  );
}
