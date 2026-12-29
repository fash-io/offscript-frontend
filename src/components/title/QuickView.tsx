"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Artwork } from "@/components/media/Artwork";
import { TitleActions } from "@/components/title/TitleActions";
import { routes } from "@/lib/constants/routes";
import { socialConversations } from "@/lib/data/community";
import { getFilmCast } from "@/lib/data/film-cast";
import { titleGenres } from "@/lib/data/genres";
import { titles } from "@/lib/data/titles";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import { getSeriesByTitle } from "@/lib/utils/series";
import { slugify } from "@/lib/utils/slug";
import { DisplayText } from "@/components/shared/DisplayText";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { useQuickView } from "@/hooks/useQuickView";
import { getTitleBySlug } from "@/lib/utils/title-lookup";

export function QuickView() {
  const { slug, closeQuickView } = useQuickView();
  const [visible, setVisible] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const selectedTitle = getTitleBySlug(slug);

  useEffect(() => {
    if (!slug) {
      const frame = window.requestAnimationFrame(() => setVisible(false));
      return () => window.cancelAnimationFrame(frame);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => setVisible(true));

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [slug]);

  const closeView = useCallback(() => {
    setVisible(false);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeQuickView();
    }, 400);
  }, [closeQuickView]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!selectedTitle) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeView();
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedTitle, closeView]);

  if (!slug || !selectedTitle) return null;

  const series =
    selectedTitle.kind === "Series"
      ? getSeriesByTitle(selectedTitle)
      : undefined;
  const cast =
    selectedTitle.kind === "Film"
      ? getFilmCast(selectedTitle)
      : (series?.cast ?? []);
  const genres =
    selectedTitle.kind === "Film"
      ? (titleGenres[slug] ?? [])
      : (series?.genres ?? []);
  const seasonCount = series?.seasons.length ?? 1;
  const seasonLabel = seasonCount
    ? `${seasonCount} ${seasonCount === 1 ? "season" : "seasons"}`
    : "Series";
  const fullPageHref =
    selectedTitle.kind === "Film" ? routes.film(slug) : routes.series(slug);
  const titleIndex = titles.findIndex((entry) => slugify(entry.name) === slug);
  const reaction =
    titleIndex >= 0 && titleIndex % 5 !== 4
      ? {
          percentage: 60 + ((titleIndex * 7) % 35),
          total: 200 + ((titleIndex * 53) % 900),
        }
      : null;
  const discussions = socialConversations
    .filter((item) => item.titleSlug === slug)
    .slice(0, 2);

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[rgba(10,10,10,0.55)] transition-opacity duration-300 ${
        visible
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
      role="presentation"
      onMouseDown={closeView}
    >
      <aside
        className={`fixed inset-y-0 right-0 z-[101] flex w-[min(520px,100vw)] flex-col overflow-hidden bg-offscript-surface max-md:inset-x-3 max-md:bottom-0 max-md:top-auto max-md:h-auto max-md:max-h-[min(72dvh,720px)] max-md:w-auto max-md:rounded-t-[10px] ${
          visible
            ? "visible translate-x-0 max-md:translate-y-0 [transition:transform_.4s_cubic-bezier(0.2,0.7,0.2,1)]"
            : "invisible translate-x-full max-md:translate-x-0 max-md:translate-y-full [transition:transform_.4s_cubic-bezier(0.2,0.7,0.2,1),visibility_0s_.4s]"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Quick view"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="sticky top-0 z-[3] flex shrink-0 items-center justify-between gap-4 border-b border-[#333] bg-offscript-surface px-[clamp(16px,4vw,36px)] py-3">
          <span className="mono text-[11px] uppercase tracking-[.12em] text-offscript-muted">
            Quick view
          </span>
          <div className="flex items-center gap-4">
            <Link
              className="border-b border-offscript-lime pb-0.5 font-mono text-xs font-medium uppercase no-underline"
              href={fullPageHref}
              onClick={closeView}
            >
              Full page
            </Link>
            <button
              className="rounded-[3px] border border-[#4a4a4a] px-3 py-1.5 font-mono text-xs uppercase text-offscript-muted hover:border-offscript-muted hover:text-offscript-text"
              type="button"
              onClick={closeView}
              aria-label="Close quick view"
            >
              Close
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="grid gap-[22px] px-[clamp(20px,4vw,36px)] pb-14 pt-7">
            <div className="grid min-w-0 grid-cols-[84px_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-[18px]">
              <div className="w-[84px] sm:w-[120px]">
                <Artwork title={selectedTitle} variant="p" />
              </div>
              <div className="min-w-0">
                <p className="mono my-3">
                  {selectedTitle.kind} · {selectedTitle.year}
                </p>
                <DisplayText
                  as="h2"
                  className="my-[6px] mb-3 min-w-0 break-words text-[clamp(28px,5vw,52px)]"
                >
                  {selectedTitle.name}
                </DisplayText>
                <p className="mono break-words">
                  {genres.join(" · ")} ·{" "}
                  {selectedTitle.kind === "Film"
                    ? `${selectedTitle.runtime} min`
                    : seasonLabel}
                </p>
                <p className="mt-3.5 text-lg leading-tight font-semibold">
                  <span className="mono block">
                    {selectedTitle.kind === "Series"
                      ? "Created by"
                      : "Directed by"}
                  </span>
                  <Link
                    onClick={closeView}
                    href={`/people/${slugify(selectedTitle.director)}`}
                  >
                    {selectedTitle.director}
                  </Link>
                </p>
              </div>
            </div>
            <TitleActions title={selectedTitle} />
            <p className="mb-2 leading-[1.55]">{selectedTitle.synopsis}</p>
            <div>
              <p className="mono mb-2.5">Featured cast</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
                {cast.slice(0, 5).map((credit, index) => (
                  <Link
                    onClick={closeView}
                    href={`/people/${slugify(credit.name)}`}
                    className="grid min-w-0 grid-cols-[40px_minmax(0,1fr)] items-center gap-x-2.5"
                    key={credit.name}
                  >
                    <InitialAvatar
                      hue={(titleIndex * 40 + index * 55) % 360}
                      initials={credit.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    />
                    <div>
                      <b className="block break-words text-sm font-semibold leading-[1.5]">
                        {credit.name}
                      </b>
                      <i className="block font-mono text-[10px] not-italic text-offscript-muted">
                        {credit.character}
                      </i>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="mono my-2.5">Community</p>
              {reaction ? (
                <>
                  <p className="my-1.5">
                    {reaction.percentage}% liked it · {reaction.total} reactions
                  </p>
                  <div className="h-1.5 bg-[#3a3a3a]">
                    <i
                      className="block h-full bg-offscript-lime opacity-[--opacity]"
                      style={
                        {
                          width: `${reaction.percentage}%`,

                          "--opacity": reaction.percentage / 100,
                        } as React.CSSProperties
                      }
                    />
                  </div>
                </>
              ) : (
                <p className="mono">Not enough reactions yet.</p>
              )}
            </div>
            <div>
              <p className="mono my-2.5 mt-5">Conversations</p>
              {discussions.length ? (
                discussions.map((discussion) => (
                  <Link
                    className="w-full py-2.5 text-left block"
                    key={discussion.id}
                    onClick={closeView}
                    href={`/conversations/${discussion.id}`}
                  >
                    <q className="text-[clamp(20px,2.6vw,32px)] text-lg font-semibold leading-[1.15] tracking-[-.02em] [quotes:none]">
                      {discussion.headline}
                    </q>
                    <span className="mono block">
                      @{discussion.username} · {discussion.replies} replies ·{" "}
                      {formatDiscussionAge(discussion.minutesAgo)}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="mono">
                  Nobody’s talking about this one yet. Start it.
                </p>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
