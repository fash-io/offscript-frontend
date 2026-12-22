"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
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
import { AccentButton } from "@/components/shared/AccentButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { useQuickView } from "@/hooks/useQuickView";

export function QuickView() {
  const { selectedTitle, isOpen, closeQuickView } = useQuickView();
  const [visible, setVisible] = useState(false);
  const [activeConversation, setActiveConversation] = useState<string | null>(
    null,
  );
  const [replies, setReplies] = useState<Record<string, string[]>>({});
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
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
  }, [isOpen]);

  const closeView = useCallback(() => {
    setVisible(false);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeQuickView();
      setActiveConversation(null);
    }, 400);
  }, [closeQuickView]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activeConversation) setActiveConversation(null);
        else closeView();
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen, activeConversation, closeView]);

  if (!selectedTitle || !isOpen) return null;

  // ...rest of your derived values and submitReply
  const slug = slugify(selectedTitle.name);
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
  const fullPageHref =
    selectedTitle.kind === "Film"
      ? routes.film(slug)
      : routes.series(slug);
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

  const submitReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeConversation) return;
    const form = event.currentTarget;
    const reply = new FormData(form).get("reply");
    if (typeof reply !== "string" || !reply.trim()) return;
    setReplies((current) => ({
      ...current,
      [activeConversation]: [
        ...(current[activeConversation] ?? []),
        reply.trim(),
      ],
    }));
    form.reset();
  };

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[rgba(10,10,10,0.55)] transition-opacity duration-300 ${
        visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      role="presentation"
      onMouseDown={closeView}
    >
      <aside
        className={`fixed inset-y-0 right-0 z-[101] flex w-[min(520px,100vw)] flex-col overflow-hidden bg-offscript-surface max-[820px]:inset-x-3 max-[820px]:bottom-0 max-[820px]:top-auto max-[820px]:h-auto max-[820px]:max-h-[min(72dvh,620px)] max-[820px]:w-auto max-[820px]:rounded-t-[10px] ${
          visible
            ? "visible translate-x-0 max-[820px]:translate-y-0 [transition:transform_.4s_cubic-bezier(0.2,0.7,0.2,1)]"
            : "invisible translate-x-full max-[820px]:translate-x-0 max-[820px]:translate-y-full [transition:transform_.4s_cubic-bezier(0.2,0.7,0.2,1),visibility_0s_.4s]"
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
                    : `${seasonCount} ${seasonCount === 1 ? "season" : "seasons"}`}
                </p>
                <p className="mt-3.5 text-lg leading-tight font-semibold">
                  <span className="mono block">
                    {selectedTitle.kind === "Series"
                      ? "Created by"
                      : "Directed by"}
                  </span>
                  {selectedTitle.director}
                </p>
              </div>
            </div>
            <TitleActions title={selectedTitle} />
            <p className="mb-2 leading-[1.55]">{selectedTitle.synopsis}</p>
            <div>
              <p className="mono mb-2.5">Featured cast</p>
              <div className="grid grid-cols-2 gap-x-3 gap-y-3.5">
                {cast.slice(0, 5).map((credit, index) => (
                  <span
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
                  </span>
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
                      className="block h-full bg-offscript-lime"
                      style={{ width: `${reaction.percentage}%` }}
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
                  <button
                    className="w-full py-2.5 text-left"
                    key={discussion.id}
                    type="button"
                    onClick={() => setActiveConversation(discussion.id)}
                  >
                    <q className="text-[clamp(20px,2.6vw,32px)] text-lg font-semibold leading-[1.15] tracking-[-.02em] [quotes:none]">
                      {discussion.headline}
                    </q>
                    <span className="mono block">
                      @{discussion.username} · {discussion.replies} replies ·{" "}
                      {formatDiscussionAge(discussion.minutesAgo)}
                    </span>
                  </button>
                ))
              ) : (
                <p className="mono">
                  Nobody’s talking about this one yet. Start it.
                </p>
              )}
            </div>
            <p className="mono">
              Public domain films. Credits from the public record; verify before
              publishing.
            </p>
          </div>
        </div>
        {activeConversation && (
          <div
            className="quick-view-thread fixed inset-0 z-[110] grid place-items-center bg-[rgba(10,10,10,.5)]"
            role="presentation"
            onMouseDown={() => setActiveConversation(null)}
          >
            <dialog
              className="m-0 max-h-[min(82dvh,740px)] w-[min(760px,calc(100vw-24px))] overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent"
              open
              aria-label="Conversation"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <button
                className="sticky top-0 z-[2] float-right mx-4 mt-3.5 border-b-2 border-offscript-lime bg-offscript-surface p-1 font-mono text-xs font-medium uppercase"
                type="button"
                onClick={() => setActiveConversation(null)}
              >
                Close
              </button>
              <div className="grid gap-4 p-7">
                <p className="mono">
                  On {selectedTitle.name} · @
                  {
                    discussions.find((item) => item.id === activeConversation)
                      ?.username
                  }
                </p>
                <h3 className="m-0 mt-1.5 font-sans text-[26px] font-semibold leading-[1.15]">
                  {
                    discussions.find((item) => item.id === activeConversation)
                      ?.headline
                  }
                </h3>
                {[
                  "Same. I had to sit in silence for ten minutes.",
                  "Hard disagree, but I respect it.",
                  "This is the take I was looking for.",
                ].map((reply, index) => (
                  <p className="m-0 border-t border-[#333] py-3" key={reply}>
                    <span className="mono">
                      @{["sade.s", "dami.d", "maro.k"][index]}
                    </span>
                    <br />
                    {reply}
                  </p>
                ))}
                {(replies[activeConversation] ?? []).map((reply, index) => (
                  <p
                    className="m-0 border-t border-[#333] py-3"
                    key={`${activeConversation}-${index}`}
                  >
                    <span className="mono">@you</span>
                    <br />
                    {reply}
                  </p>
                ))}
                <form
                  className="flex gap-2 max-md:flex-col"
                  onSubmit={submitReply}
                >
                  <input
                    className="min-w-0 flex-1 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit"
                    name="reply"
                    required
                    placeholder="Add your take. No review required."
                  />
                  <AccentButton square type="submit">
                    Reply
                  </AccentButton>
                </form>
              </div>
            </dialog>
          </div>
        )}
      </aside>
    </div>
  );
}
