"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Artwork } from "@/components/media/Artwork";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { routes } from "@/lib/constants/routes";
import { socialConversations } from "@/lib/data/community";
import { getFilmCast, type CastCredit } from "@/lib/data/film-cast";
import { titleGenres } from "@/lib/data/genres";
import { titles } from "@/lib/data/titles";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import { getSeriesByTitle } from "@/lib/utils/series";
import { slugify } from "@/lib/utils/slug";
import { DisplayText } from "@/components/shared/DisplayText";
import { useQuickView } from "@/hooks/useQuickView";
import { getTitleBySlug } from "@/lib/utils/title-lookup";

export function QuickView() {
  const { slug, closeQuickView } = useQuickView();
  const { titles: marks, toggleTitleAction } = usePrototypeState();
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
  const cast: CastCredit[] =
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
  const listed = marks.watchlist.has(slug);
  const watched = marks.watched.has(slug);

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
        className={`fixed inset-y-0 right-0 z-[101] flex w-[min(520px,100vw)] flex-col overflow-hidden bg-offscript-surface max-md:inset-x-0 max-md:bottom-0 max-md:top-auto max-md:h-[94dvh] max-md:w-auto max-md:rounded-t-[10px] ${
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
            <div className="grid gap-2">
              <button
                type="button"
                aria-pressed={listed}
                onClick={() => toggleTitleAction(slug, "watchlist")}
                className={`min-h-12 rounded-[3px] border border-offscript-lime px-4 text-sm font-semibold ${listed ? "text-offscript-lime" : "bg-offscript-lime text-[#171717]"}`}
              >
                {listed ? "✓ On watchlist" : "Add to Watchlist"}
              </button>
              <button
                type="button"
                aria-pressed={watched}
                onClick={() => toggleTitleAction(slug, "watched")}
                className={`min-h-11 rounded-[3px] border px-4 text-sm font-semibold ${watched ? "border-offscript-text" : "border-[#555] hover:border-offscript-text"}`}
              >
                {watched ? "✓ Watched" : "Mark as Watched"}
              </button>
              <div
                className="flex justify-center gap-2 ml-auto"
                role="group"
                aria-label="Your reaction"
              >
                {(["liked", "disliked"] as const).map((action) => {
                  const on = marks[action].has(slug);
                  return (
                    <button
                      key={action}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleTitleAction(slug, action)}
                      className={`min-h-11 min-w-20 border-b-2 px-3 text-sm ${on ? "border-offscript-lime text-offscript-text" : "border-transparent text-offscript-muted hover:text-offscript-text"}`}
                    >
                      {action === "liked"
                        ? on
                          ? "Liked"
                          : "Like"
                        : on
                          ? "Disliked"
                          : "Dislike"}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="mb-2 leading-[1.55]">{selectedTitle.synopsis}</p>
            <div>
              <p className="meta mb-2.5">Featured cast</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
                {cast.slice(0, 4).map((credit) => (
                  <Link
                    onClick={closeView}
                    href={`/people/${slugify(credit.name)}`}
                    className="grid min-w-0 grid-cols-[40px_minmax(0,1fr)] items-center gap-x-2.5"
                    key={credit.name}
                  >
                    <span
                      aria-hidden="true"
                      className="relative grid size-10 place-items-center overflow-hidden rounded-full bg-[#3a3a3a] text-xs font-semibold text-offscript-muted"
                    >
                      {credit.name
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")}
                      {credit.portrait && (
                        // A portrait that fails to load leaves the initials showing.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          alt=""
                          className="absolute inset-0 size-full object-cover"
                          src={credit.portrait}
                          onError={(event) => event.currentTarget.remove()}
                        />
                      )}
                    </span>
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
              <p className="meta my-2.5">Community verdict</p>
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
              <p className="meta my-2.5">Conversations</p>
              {discussions.length ? (
                discussions.map((discussion) => (
                  <Link
                    className="block border-t border-[#3a3a3a] py-3 no-underline hover:text-offscript-lime"
                    key={discussion.id}
                    onClick={closeView}
                    href={`/conversations/${discussion.id}`}
                  >
                    <span className="line-clamp-2 text-[15px] font-semibold leading-snug">
                      {discussion.spoiler
                        ? "Spoiler discussion"
                        : discussion.headline}
                    </span>
                    <span className="meta mt-1 block">
                      @{discussion.username} · {discussion.replies} replies ·{" "}
                      {formatDiscussionAge(discussion.minutesAgo)}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="meta">Nobody’s talking about this one yet.</p>
              )}
            </div>
            <Link
              className="justify-self-start border-b border-offscript-lime py-2 text-sm font-semibold no-underline"
              href={fullPageHref}
              onClick={closeView}
            >
              See the full title page
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
