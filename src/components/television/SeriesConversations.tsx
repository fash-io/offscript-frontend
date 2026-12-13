"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  formatDiscussionAge,
  getSeriesDiscussions,
} from "@/lib/data/series-discussions";
import type { SeriesDetails, SeriesDiscussion } from "@/lib/types/series";
import { getAiredEpisodeKeys, getSeriesProgress } from "@/lib/utils/series";
import { useSeriesProgress } from "@/components/providers/SeriesProgressProvider";
import { ActionButton } from "@/components/shared/ActionButton";
import { AccentButton } from "@/components/shared/AccentButton";
import { DisplayText } from "@/components/shared/DisplayText";

type DiscussionScope =
  | { type: "show" }
  | { type: "season"; season: number }
  | { type: "episode"; season: number; episode: number };

type SeriesConversationsProps = {
  details: SeriesDetails;
  title: string;
  scope: DiscussionScope;
  heading?: string;
};

const groups = [
  { category: "hl", label: "Community highlights" },
  { category: "tr", label: "Trending now" },
  { category: "rc", label: "Recent" },
] as const;

export function SeriesConversations({
  details,
  title,
  scope,
  heading = "Talk about it",
}: SeriesConversationsProps) {
  const { watchedEpisodes } = useSeriesProgress();
  const watched = watchedEpisodes(details.slug);
  const progress = getSeriesProgress(details, watched);
  const [hideEpisodeSpoilers, setHideEpisodeSpoilers] = useState(true);
  const [hideUnfinishedSpoilers, setHideUnfinishedSpoilers] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [userDiscussions, setUserDiscussions] = useState<SeriesDiscussion[]>(
    [],
  );
  const [selected, setSelected] = useState<SeriesDiscussion | null>(null);
  const [composing, setComposing] = useState(false);
  const [replies, setReplies] = useState<Record<string, string[]>>({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!selected && !composing) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
        setComposing(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [composing, selected]);

  const generated = useMemo(
    () => getSeriesDiscussions(details, title),
    [details, title],
  );
  const scoped = [...generated.discussions, ...userDiscussions].filter(
    (discussion) => {
      if (scope.type !== discussion.level) return false;
      if (scope.type === "season" || scope.type === "episode") {
        if (discussion.season !== scope.season) return false;
      }
      return scope.type !== "episode" || discussion.episode === scope.episode;
    },
  );

  const seasonFinished = (seasonNumber: number) => {
    const aired = getAiredEpisodeKeys(details).filter(
      (key) => Number(key.split(":")[0]) === seasonNumber,
    );
    return aired.length > 0 && aired.every((key) => watched.has(key));
  };

  const isHidden = (discussion: SeriesDiscussion) => {
    if (revealed.has(discussion.id)) return false;
    if (discussion.level === "episode" && hideEpisodeSpoilers) {
      return !watched.has(`${discussion.season}:${discussion.episode}`);
    }
    if (discussion.containsSpoilers && hideUnfinishedSpoilers) {
      return discussion.level === "show"
        ? progress.status !== "Watched"
        : !seasonFinished(discussion.season);
    }
    return false;
  };

  const entries = (category: SeriesDiscussion["category"]) => {
    const matching = scoped.filter(
      (discussion) => discussion.category === category,
    );
    if (category === "tr")
      matching.sort((left, right) => right.replies - left.replies);
    if (category === "rc")
      matching.sort((left, right) => left.minutesAgo - right.minutesAgo);
    return matching.slice(0, 3);
  };

  const postReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const form = event.currentTarget;
    const reply = new FormData(form).get("reply");
    if (typeof reply !== "string" || !reply.trim()) return;
    setReplies((current) => ({
      ...current,
      [selected.id]: [...(current[selected.id] ?? []), reply.trim()],
    }));
    form.reset();
  };

  const postConversation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const headline = new FormData(form).get("headline");
    const containsSpoilers = new FormData(form).get("spoilers") === "on";
    if (typeof headline !== "string" || !headline.trim()) return;
    const discussion: SeriesDiscussion = {
      id: `${details.slug}-user-${Date.now()}`,
      level: scope.type,
      season: scope.type === "show" ? 0 : scope.season,
      episode: scope.type === "episode" ? scope.episode : 0,
      headline: headline.trim(),
      category: "rc",
      containsSpoilers,
      user: "you",
      replies: 0,
      minutesAgo: 0,
    };
    setUserDiscussions((current) => [discussion, ...current]);
    setComposing(false);
    setNotice("Posted to Recent (prototype).");
    form.reset();
  };

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <DisplayText as="h2" className="text-[clamp(30px,5vw,40px)]">
          {heading}
        </DisplayText>
        <div className="flex flex-wrap gap-3 max-md:w-full">
          <ActionButton
            className="max-md:flex-1"
            type="button"
            onClick={() => setSettingsOpen((open) => !open)}
          >
            Spoiler settings
          </ActionButton>
          <AccentButton
            square
            className="max-md:flex-1"
            type="button"
            onClick={() => setComposing(true)}
          >
            Start a conversation
          </AccentButton>
        </div>
      </div>

      {settingsOpen && (
        <div className="mt-5 grid gap-3 border-t border-[#3a3a3a] pt-5">
          <label>
            <input
              checked={hideEpisodeSpoilers}
              onChange={(event) => setHideEpisodeSpoilers(event.target.checked)}
              type="checkbox"
            />{" "}
            Hide episode discussions until I’ve marked that episode watched
          </label>
          <label>
            <input
              checked={hideUnfinishedSpoilers}
              onChange={(event) =>
                setHideUnfinishedSpoilers(event.target.checked)
              }
              type="checkbox"
            />{" "}
            Hide season and show spoilers until I’ve finished them
          </label>
          <p className="mono">
            You can always reveal any discussion deliberately.
          </p>
        </div>
      )}

      {groups.map((group, i) => {
        const items = entries(group.category);
        return (
          <div key={group.category} className="px-3">
            <p className="mono mt-9 text-offscript-lime">{group.label}</p>
            {items.length ? (
              items.map((discussion, index) => {
                const hidden = isHidden(discussion);
                const context =
                  discussion.level === "show"
                    ? ``
                    : discussion.level === "season"
                      ? `Season ${discussion.season} discussion`
                      : `S${discussion.season} · E${discussion.episode} discussion`;
                return (
                  <div
                    className={`flex items-start gap-5 border-t border-[#3a3a3a] py-[22px] ${(2 * i + index) % 2 ? "md:flex-row-reverse md:text-right" : ""}`}
                    key={discussion.id}
                  >
                    <button
                      className={`grid max-w-[60ch] gap-2 text-inherit max-md:text-left ${(2 * i + index) % 2 ? "md:text-right" : "text-left"}`}
                      type="button"
                      onClick={() => {
                        if (hidden)
                          setRevealed((current) =>
                            new Set(current).add(discussion.id),
                          );
                        else setSelected(discussion);
                      }}
                    >
                      <span className="mono text-offscript-lime">
                        {context}
                      </span>
                      <q
                        className={`text-[clamp(20px,2.6vw,32px)] font-semibold leading-[1.15] tracking-[-.02em] [quotes:none] ${hidden ? "blur-[7px] transition-[filter] hover:blur-[5px]" : ""}`}
                      >
                        {discussion.headline}
                      </q>
                      <span className="mono">
                        @{discussion.user} ·{" "}
                        {discussion.replies +
                          (replies[discussion.id]?.length ?? 0)}{" "}
                        replies · {formatDiscussionAge(discussion.minutesAgo)} ·{" "}
                        {discussion.containsSpoilers
                          ? "Spoilers"
                          : "Spoiler-free"}
                        {hidden && (
                          <span className="text-offscript-lime">
                            {" "}
                            · Click to reveal
                          </span>
                        )}
                      </span>
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="mono">Nothing here yet. Start it.</p>
            )}
          </div>
        );
      })}
      <p className="mono mt-4" role="status" aria-live="polite">
        {notice}
      </p>

      {(selected || composing) && (
        <div
          className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]"
          role="presentation"
          onMouseDown={() => {
            setSelected(null);
            setComposing(false);
          }}
        >
          <dialog
            className="fixed left-1/2 top-1/2 m-0 max-h-[90vh] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent"
            open
            aria-label={composing ? "Start a conversation" : "Conversation"}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="sticky top-0 z-[2] float-right mx-4 mt-3.5 border-b-2 border-offscript-lime bg-offscript-surface p-1 font-mono text-xs font-medium uppercase"
              type="button"
              onClick={() => {
                setSelected(null);
                setComposing(false);
              }}
            >
              Close
            </button>
            {composing ? (
              <form className="grid gap-3.5 p-7" onSubmit={postConversation}>
                <p className="mono">New conversation · {title}</p>
                <input
                  className="min-w-0 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit"
                  name="headline"
                  maxLength={120}
                  required
                  placeholder="Say it in a sentence"
                />
                <label className="mono leading-[1.5]">
                  <input
                    className="accent-offscript-lime"
                    name="spoilers"
                    type="checkbox"
                  />{" "}
                  This contains spoilers
                </label>
                <AccentButton
                  square
                  className="justify-self-start"
                  type="submit"
                >
                  Post
                </AccentButton>
              </form>
            ) : selected ? (
              <div className="grid gap-4 p-7">
                <div>
                  <p className="mono ctx">
                    @{selected.user} ·{" "}
                    {formatDiscussionAge(selected.minutesAgo)}
                  </p>
                  <h3 className="m-0 mt-1.5 font-sans text-[26px] font-semibold leading-[1.15]">
                    {selected.headline}
                  </h3>
                  <p className="mono">
                    {selected.containsSpoilers
                      ? "Spoilers: reveal intentionally"
                      : "Spoiler-free"}
                  </p>
                </div>
                <div>
                  {generated.sampleReplies.map(([user, reply], index) => (
                    <p
                      className="m-0 border-t border-[#333] py-3"
                      key={`${user}-${index}`}
                    >
                      <span className="mono">@{user}</span>
                      <br />
                      {reply}
                    </p>
                  ))}
                  {(replies[selected.id] ?? []).map((reply, index) => (
                    <p
                      className="m-0 border-t border-[#333] py-3"
                      key={`${selected.id}-${index}`}
                    >
                      <span className="mono">@you</span>
                      <br />
                      {reply}
                    </p>
                  ))}
                </div>
                <form
                  className="flex gap-2 max-md:flex-col"
                  onSubmit={postReply}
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
                <p className="mono">Showing sample replies and yours.</p>
              </div>
            ) : null}
          </dialog>
        </div>
      )}
    </section>
  );
}
