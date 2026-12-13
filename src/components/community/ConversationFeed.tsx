"use client";

import { useMemo, useState, type FormEvent } from "react";
import { communityPeople, YOUR_WATCHED_TITLES } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import type { SocialConversation } from "@/lib/types/social";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
import { routes } from "@/lib/constants/routes";
import { Artwork } from "@/components/media/Artwork";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import Link from "next/link";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import { AccentButton } from "@/components/shared/AccentButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { AuthDialog } from "@/components/overlays/AuthDialog";
import { useQuickView } from "@/hooks/useQuickView";

type ConversationTab = "For You" | "Following" | "Trending" | "Recent";
type ConversationCategory =
  | "All"
  | "Movies"
  | "TV Shows"
  | "Seasons"
  | "Episodes"
  | "People"
  | "General";
type ConversationSort = "recommended" | "recent" | "discussed";

type ConversationFeedProps = {
  initialTab?: ConversationTab;
  category?: ConversationCategory;
  sort?: ConversationSort;
  pageSize?: number | null;
  detailLinks?: boolean;
  showCount?: boolean;
};

export function ConversationFeed({
  initialTab = "For You",
  category = "All",
  sort,
  pageSize = 3,
  detailLinks = false,
  showCount = false,
}: ConversationFeedProps) {
  const { following, loggedIn, setLoggedIn } = usePrototypeState();
  const tab = initialTab;
  const [active, setActive] = useState<SocialConversation | null>(null);
  const [replies, setReplies] = useState<Record<string, string[]>>({});
  const [authOpen, setAuthOpen] = useState(false);
  const { openQuickView } = useQuickView();

  const items = useMemo(() => {
    const result = allConversations.filter((item) => {
      const title = titles.find(
        (entry) => slugify(entry.name) === item.titleSlug,
      );
      const itemCategory =
        item.category === "season"
          ? "Seasons"
          : item.category === "episode"
            ? "Episodes"
            : item.category === "people"
              ? "People"
              : title?.kind === "Series"
                ? "TV Shows"
                : title?.kind === "Film"
                  ? "Movies"
                  : "General";
      const matchesTab =
        tab === "Following"
          ? following.has(item.username)
          : tab === "For You"
            ? YOUR_WATCHED_TITLES.includes(item.titleSlug) ||
              following.has(item.username)
            : true;
      return matchesTab && (category === "All" || itemCategory === category);
    });
    const activeSort =
      tab === "Recent"
        ? "recent"
        : tab === "Trending"
          ? "discussed"
          : (sort ?? "recommended");
    result.sort((left, right) => {
      if (activeSort === "recent") return left.minutesAgo - right.minutesAgo;
      if (activeSort === "discussed") return right.replies - left.replies;
      return 0;
    });
    return pageSize === null ? result : result.slice(0, pageSize);
  }, [category, following, pageSize, sort, tab]);
  const activeTitle = active
    ? titles.find((title) => slugify(title.name) === active.titleSlug)
    : undefined;

  const submitReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!active) return;
    if (!loggedIn) {
      setAuthOpen(true);
      return;
    }
    const form = event.currentTarget;
    const value = new FormData(form).get("reply");
    if (typeof value !== "string" || !value.trim()) return;
    setReplies((current) => ({
      ...current,
      [active.id]: [...(current[active.id] ?? []), value.trim()],
    }));
    form.reset();
  };

  return (
    <>
      <div className="discovery-feed">
        {showCount && (
          <p className="mono mb-3 text-offscript-muted">
            {items.length}{" "}
            {items.length === 1 ? "conversation" : "conversations"}
          </p>
        )}
        {items.length ? (
          items.map((item, index) => {
            const title = titles.find(
              (entry) => slugify(entry.name) === item.titleSlug,
            );
            const person = communityPeople.find(
              (entry) => entry.username === item.username,
            );
            if (!title || !person) return null;
            return (
              <div
                className={`flex items-start max-md:flex-col gap-5 border-t border-[#3a3a3a] py-[22px] ${index % 2 ? "ml-0 mr-[var(--o,0)] md:flex-row-reverse md:text-right" : "ml-[var(--o,0)]"}`}
                key={item.id}
                style={
                  { "--o": `${(index * 37) % 12}%` } as React.CSSProperties
                }
              >
                <button
                  className="w-[var(--w,60px)] flex-none text-left"
                  type="button"
                  aria-label={`Quick view: ${title.name}`}
                  style={
                    {
                      "--w": `${[60, 112, 76][index % 3]}px`,
                    } as React.CSSProperties
                  }
                  onClick={() => openQuickView(title)}
                >
                  <span
                    className="block"
                    style={{ width: [60, 82, 76][index % 3] }}
                  >
                    <Artwork title={title} variant={title.shape} />
                  </span>
                </button>
                {detailLinks ? (
                  <Link
                    className={`grid max-w-[60ch] gap-2 no-underline max-md:text-left ${index % 2 ? "text-right" : "text-left"}`}
                    href={`/conversations/${item.id}`}
                  >
                    <q className="text-[clamp(20px,2.6vw,32px)] font-semibold leading-[1.15] tracking-[-.02em] [quotes:none] hover:text-offscript-lime">
                      {item.headline}
                    </q>
                    <span className="mono">
                      on <u>{title.name}</u> · @{person.username} ·{" "}
                      {item.replies + (replies[item.id]?.length ?? 0)} replies ·{" "}
                      {formatDiscussionAge(item.minutesAgo)}
                      {item.minutesAgo < 60 && (
                        <em className="text-offscript-lime not-italic">
                          {" "}
                          live
                        </em>
                      )}
                    </span>
                  </Link>
                ) : (
                  <button
                    className={`grid max-w-[60ch] gap-2 max-md:text-left ${index % 2 ? "text-right" : "text-left"}`}
                    type="button"
                    onClick={() => setActive(item)}
                  >
                    <q className="text-[clamp(20px,2.6vw,32px)] font-semibold leading-[1.15] tracking-[-.02em] [quotes:none] group-hover:text-offscript-lime">
                      {item.headline}
                    </q>
                    <span className="mono">
                      on <u>{title.name}</u> · @{person.username} ·{" "}
                      {item.replies + (replies[item.id]?.length ?? 0)} replies ·{" "}
                      {formatDiscussionAge(item.minutesAgo)}
                      {item.minutesAgo < 60 && (
                        <em className="text-offscript-lime not-italic">
                          {" "}
                          live
                        </em>
                      )}
                    </span>
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <p className="mono py-8">
            {tab === "Following"
              ? "Nothing new from them yet."
              : "No conversations here yet. Try another filter, or start one."}
          </p>
        )}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]"
          role="presentation"
          onMouseDown={() => setActive(null)}
        >
          <dialog
            className="fixed left-1/2 top-1/2 m-0 max-h-[90vh] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent"
            open
            aria-label="Conversation"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="sticky top-0 z-[2] float-right mx-4 mt-3.5 border-b-2 border-offscript-lime bg-offscript-surface p-1 font-mono text-xs font-medium uppercase"
              type="button"
              onClick={() => setActive(null)}
            >
              Close
            </button>
            <div className="grid gap-4 p-7">
              <p className="mono ctx">
                Discussion · @{active.username} ·{" "}
                {formatDiscussionAge(active.minutesAgo)}
              </p>
              <DisplayText as="h2" className="text-4xl">
                {active.headline}
              </DisplayText>
              <p className="mono">
                About:{" "}
                <Link
                  className="border-b border-[#555] font-semibold transition-colors hover:border-offscript-lime hover:text-offscript-lime"
                  href={
                    activeTitle?.kind === "Series"
                      ? routes.series(active.titleSlug)
                      : routes.film(active.titleSlug)
                  }
                >
                  {activeTitle?.name}
                </Link>
              </p>
              {[
                "Same. I had to sit in silence for ten minutes.",
                "Hard disagree, but I respect it.",
                "This is the take I was looking for.",
              ].map((reply, index) => (
                <p className="m-0 border-t border-[#333] py-3" key={reply}>
                  <span className="mono">
                    @{communityPeople[index].username}
                  </span>
                  <br />
                  {reply}
                </p>
              ))}
              {(replies[active.id] ?? []).map((reply, index) => (
                <p
                  className="m-0 border-t border-[#333] py-3"
                  key={`${active.id}-${index}`}
                >
                  <span className="mono">@you</span>
                  <br />
                  {reply}
                </p>
              ))}
              <p className="mono">Showing sample replies and yours.</p>
              <form
                className="flex gap-2 max-md:flex-col"
                onSubmit={submitReply}
              >
                <input
                  className="min-w-0 flex-1 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 font-sans text-inherit"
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

      {authOpen && (
        <AuthDialog
          mode="join"
          onClose={() => setAuthOpen(false)}
          onSuccess={() => {
            setLoggedIn(true);
            setAuthOpen(false);
          }}
        />
      )}
    </>
  );
}
