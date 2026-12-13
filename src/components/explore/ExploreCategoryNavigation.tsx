import Link from "next/link";
import { routes } from "@/lib/constants/routes";

const categories = [
  { label: "All", href: routes.discovery, id: "all" },
  { label: "Movies", href: "/explore/movies", id: "movies" },
  { label: "TV Shows", href: "/explore/shows", id: "shows" },
  { label: "Conversations", href: routes.conversations, id: "conversations" },
  { label: "Collections", href: "/explore/collections", id: "collections" },
  { label: "People", href: routes.people, id: "people" },
] as const;

export type ExploreCategoryId = (typeof categories)[number]["id"];

export function ExploreCategoryNavigation({
  active,
  onSelect,
}: {
  active: ExploreCategoryId;
  onSelect?: (category: ExploreCategoryId) => void;
}) {
  return (
    <nav
      className="sticky top-[56px] z-40 flex gap-x-6 overflow-x-auto border-b border-[#2c2c2c] bg-[rgba(23,23,23,0.94)] px-[clamp(16px,4vw,48px)] py-[10px] backdrop-blur-[10px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Explore categories"
      role={onSelect ? "tablist" : undefined}
    >
      {categories.map((category) => {
        const className = `shrink-0 border-b-2 py-1.5 text-sm no-underline ${
          active === category.id
            ? "border-offscript-lime text-offscript-text"
            : "border-transparent text-offscript-muted hover:text-offscript-text"
        }`;

        return onSelect ? (
          <button
            aria-selected={active === category.id}
            className={`${className} bg-transparent`}
            key={category.id}
            onClick={() => onSelect(category.id)}
            role="tab"
            type="button"
          >
            {category.label}
          </button>
        ) : (
          <Link
            aria-current={active === category.id ? "page" : undefined}
            className={className}
            href={category.href}
            key={category.id}
          >
            {category.label}
          </Link>
        );
      })}
    </nav>
  );
}
