"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { routes } from "@/lib/constants/routes";

const categories = [
  { label: "All", href: routes.discovery, id: "all" },
  { label: "Movies", href: "/explore/movies", id: "movies" },
  { label: "TV Shows", href: "/explore/shows", id: "shows" },
  // { label: "Conversations", href: routes.conversations, id: "conversations" },
  { label: "Collections", href: "/explore/collections", id: "collections" },
  { label: "People", href: "/explore/people", id: "people" },
] as const;

export type ExploreCategoryId = (typeof categories)[number]["id"];

export function ExploreCategoryNavigation({
  active,
  onSelect,
  previewLinks = false,
}: {
  active: ExploreCategoryId;
  onSelect?: (category: ExploreCategoryId) => void;
  previewLinks?: boolean;
}) {
  const nav = useRef<HTMLElement>(null);
  // On narrow screens keep the current category in view without moving the page.
  useEffect(() => {
    const bar = nav.current;
    const current = bar?.querySelector<HTMLElement>(
      '[aria-current="page"],[aria-selected="true"]',
    );
    if (bar && current)
      bar.scrollLeft =
        current.offsetLeft - (bar.clientWidth - current.offsetWidth) / 2;
  }, [active]);
  const previewHref = (category: (typeof categories)[number]) => category.href;
  return (
    <nav
      ref={nav}
      className="sticky top-[64px] z-40 flex gap-x-6 overflow-x-auto border-b border-[#2c2c2c] bg-[rgba(23,23,23,0.94)] py-[10px] backdrop-blur-[10px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Explore categories"
      role={onSelect ? "tablist" : undefined}
    >
      {categories.map((category) => {
        const className = `shrink-0 border-b-2 py-2.5 text-sm no-underline ${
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
            href={previewLinks ? previewHref(category) : category.href}
            key={category.id}
          >
            {category.label}
          </Link>
        );
      })}
    </nav>
  );
}
