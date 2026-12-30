"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { usePublishing } from "@/components/publish/Publishing";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { AccentButton } from "@/components/shared/AccentButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { allConversations } from "@/lib/data/conversation-directory";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

export type Thread = {
  id: string;
  headline: string;
  body?: string;
  username: string;
  replies: number;
  minutesAgo: number;
  spoiler: boolean;
  /** What the thread is about, e.g. "Whole series" or "S1 · E2". */
  context: string;
};

const field =
  "min-w-0 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit";

/** The list, reveal, thread and compose behaviour shared by films and TV. */
export function ConversationThreads({
  heading,
  about,
  threads,
  isHidden,
  onPost,
  sampleReplies,
  controls,
  subject,
}: {
  heading: string;
  about: string;
  threads: Thread[];
  /** Whether a spoiler thread starts hidden. */
  isHidden: (thread: Thread) => boolean;
  onPost: (post: { headline: string; body: string; spoiler: boolean }) => void;
  sampleReplies: readonly (readonly [string, string, ...unknown[]])[];
  controls?: ReactNode;
  /** Title slug. When set, shared Thoughts and Conversations join the stream. */
  subject?: string;
}) {
  const router = useRouter();
  const { items, register, replies: shared, open: compose } = usePublishing();
  const { titles, requireAuth } = usePrototypeState();
  const [sort, setSort] = useState<"Latest" | "Popular">("Latest");
  const [limit, setLimit] = useState(subject ? 4 : 5);
  const [query, setQuery] = useState("");
  const viewingAll = Boolean(subject) && limit === Infinity;
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [selected, setSelected] = useState<Thread | null>(null);
  const [composing, setComposing] = useState(false);
  const [replies, setReplies] = useState<Record<string, string[]>>({});
  const open = Boolean(selected || composing);
  const close = () => {
    setSelected(null);
    setComposing(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const mine: Thread[] = items
    .filter((item) => subject && item.subject === subject)
    .map((item) => ({
      id: `mine-${item.id}`,
      headline: item.headline || item.body,
      body: item.headline ? item.body : undefined,
      username: "you",
      replies: shared.filter((reply) => reply.post === item.key).length,
      minutesAgo: 0,
      spoiler: item.spoiler,
      context: item.kind === "thought" ? "Thought" : "Conversation",
    }));
  const isMine = (thread: Thread) => thread.id.startsWith("mine-");
  const needle = query.trim().toLowerCase();
  const matches = [...mine, ...threads].filter((thread) =>
    `${thread.headline} ${thread.body ?? ""}`.toLowerCase().includes(needle),
  );
  const sorted = matches.sort((a, b) =>
    sort === "Latest" ? a.minutesAgo - b.minutesAgo : b.replies - a.replies,
  );
  const count = (thread: Thread) =>
    thread.replies + (replies[thread.id]?.length ?? 0);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    if (composing && text("headline")) {
      onPost({
        headline: text("headline"),
        body: text("body"),
        spoiler: data.get("spoilers") === "on",
      });
      setSort("Latest");
      setComposing(false);
    } else if (selected && text("reply")) {
      setReplies((current) => ({
        ...current,
        [selected.id]: [...(current[selected.id] ?? []), text("reply")],
      }));
      event.currentTarget.reset();
    }
  };

  return (
    <section id="conversations" className="min-w-0 scroll-mt-32">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <DisplayText as="h2" className="text-[clamp(34px,5.2vw,90px)]">
          {heading}
        </DisplayText>
        {subject ? (
          <div className="flex flex-wrap gap-3 max-md:w-full">
            {(["thought", "conversation"] as const).map((kind) => (
              <AccentButton
                square
                className="max-md:w-full"
                key={kind}
                type="button"
                onClick={() => {
                  const start = () => compose(subject, kind);
                  requireAuth("share on Offscript", start);
                }}
              >
                {kind === "thought" ? "Share a thought" : "Start a conversation"}
              </AccentButton>
            ))}
          </div>
        ) : (
        <AccentButton
          square
          className="max-md:w-full"
          type="button"
          onClick={() => setComposing(true)}
        >
          Start a conversation
        </AccentButton>
        )}
      </div>
      <div
        className="mt-5 flex flex-wrap items-center gap-5"
        role="group"
        aria-label="Sort conversations"
      >
        {(["Latest", "Popular"] as const).map((item) => (
          <button
            aria-pressed={sort === item}
            className={`mono min-h-11 border-b-2 ${sort === item ? "border-offscript-lime text-offscript-text" : "border-transparent"}`}
            key={item}
            type="button"
            onClick={() => setSort(item)}
          >
            {item}
          </button>
        ))}
      </div>
      {controls}
      {viewingAll && (
        <input
          type="search"
          aria-label="Search discussions"
          placeholder={`Search ${sorted.length} discussions`}
          className={`${field} mt-4 w-full`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}
      <div className="mt-3">
        {sorted.length === 0 && (
          <p className="mono py-6">{needle ? "No discussions found. Try another search." : "No thoughts yet. Be the first to share yours."}</p>
        )}
        {sorted.slice(0, limit).map((thread, index) => {
          const hidden =
            thread.spoiler &&
            !revealed.has(thread.id) &&
            (isMine(thread)
              ? !titles.watched.has(subject!)
              : isHidden(thread));
          return (
            <article
              className={`border-t border-[#3a3a3a] py-6 ${index % 3 === 1 ? "md:pl-24" : ""}`}
              key={thread.id}
            >
              <p className="mono m-0 mb-2 text-offscript-lime">
                {subject && !isMine(thread) && "Conversation · "}
                {thread.context}
                {thread.spoiler && " · Spoilers"}
              </p>
              {hidden ? (
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-lg text-offscript-muted">
                    Spoiler, hidden.
                  </span>
                  <button
                    className="min-h-11 border border-offscript-lime px-4 text-sm text-offscript-lime"
                    type="button"
                    onClick={() =>
                      setRevealed((current) => new Set(current).add(thread.id))
                    }
                  >
                    Reveal
                  </button>
                </div>
              ) : (
                <button
                  className={`block text-left font-semibold leading-[1.15] tracking-[-.02em] hover:text-offscript-lime ${index === 0 ? "text-[clamp(26px,3.6vw,44px)]" : "text-[clamp(20px,2.4vw,28px)]"}`}
                  type="button"
                  onClick={() => {
                    if (!isMine(thread))
                      register({ key: thread.id, kind: "conversation", subject: subject ?? "", headline: thread.headline, body: thread.body ?? "", spoiler: thread.spoiler, username: thread.username, seeds: sampleReplies });
                    router.push(`/conversations/${thread.id}`);
                  }}
                >
                  {thread.headline}
                </button>
              )}
              <p className="mono m-0 mt-2">
                @{thread.username} · {count(thread)} replies ·{" "}
                {formatDiscussionAge(thread.minutesAgo)}
              </p>
            </article>
          );
        })}
      </div>
      {sorted.length > limit && (
        <button
          className="mono min-h-11 underline"
          type="button"
          onClick={() => setLimit((value) => (subject ? Infinity : value + 5))}
        >
          {subject ? "View all discussions" : "More conversations"}
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]"
          role="presentation"
          onMouseDown={close}
        >
          <dialog
            open
            aria-label={composing ? "Start a conversation" : "Conversation"}
            className="fixed left-1/2 top-1/2 m-0 max-h-[85dvh] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-5 text-offscript-text md:p-7"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="mono ml-auto block min-h-11 underline"
              type="button"
              onClick={close}
            >
              Close
            </button>
            {composing ? (
              <form className="grid gap-3.5" onSubmit={submit}>
                <p className="mono">New conversation · {about}</p>
                <input
                  className={field}
                  name="headline"
                  required
                  maxLength={120}
                  placeholder="Say it in a sentence"
                  aria-label="Your thought"
                />
                <textarea
                  className={field}
                  name="body"
                  rows={4}
                  placeholder="More, if you want. No review required."
                  aria-label="More detail"
                />
                <label className="mono flex min-h-11 items-center gap-2">
                  <input
                    className="size-5 accent-offscript-lime"
                    name="spoilers"
                    type="checkbox"
                  />
                  This contains spoilers
                </label>
                <AccentButton square type="submit">
                  Post
                </AccentButton>
              </form>
            ) : selected ? (
              <div className="grid gap-3">
                <p className="mono m-0">
                  {selected.context} · @{selected.username}
                </p>
                <h3 className="m-0 text-[26px] font-semibold leading-[1.15]">
                  {selected.headline}
                </h3>
                {selected.body && (
                  <p className="m-0 leading-relaxed">{selected.body}</p>
                )}
                {allConversations.some((item) => item.id === selected.id) && (
                  <Link
                    className="mono underline"
                    href={`/conversations/${selected.id}`}
                  >
                    Open the full conversation
                  </Link>
                )}
                {[
                  ...(selected.username === "you" ? [] : sampleReplies),
                  ...(replies[selected.id] ?? []).map(
                    (reply) => ["you", reply] as const,
                  ),
                ].map(([user, reply], index) => (
                  <div className="ml-3 border-l border-[#555] pl-3" key={index}>
                    <span className="mono">@{user}</span>
                    <p className="m-0 mt-1">{reply}</p>
                  </div>
                ))}
                <form className="flex gap-2 max-md:flex-col" onSubmit={submit}>
                  <input
                    className={`${field} flex-1`}
                    name="reply"
                    required
                    placeholder="Add your take"
                    aria-label="Your reply"
                  />
                  <AccentButton square type="submit">
                    Reply
                  </AccentButton>
                </form>
              </div>
            ) : null}
          </dialog>
        </div>
      )}
    </section>
  );
}
