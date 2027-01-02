"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useCovered } from "@/components/publish/useCovered";
import { usePublishing } from "@/components/publish/Publishing";
import { sampleThoughts } from "@/components/publish/SampleActivity";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { DisplayText } from "@/components/shared/DisplayText";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import { titleRef } from "@/lib/data/subjects";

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
  threads,
  isHidden,
  sampleReplies,
  controls,
  subject,
  at,
  full,
}: {
  at?: { season: number; episode?: number };
  full?: boolean;
  heading: string;
  about: string;
  threads: Thread[];
  /** Whether a spoiler thread starts hidden. */
  isHidden: (thread: Thread) => boolean;
  sampleReplies: readonly (readonly [string, string, ...unknown[]])[];
  controls?: ReactNode;
  /** Title slug. When set, shared Thoughts and Conversations join the stream. */
  subject?: string;
}) {
  const covered = useCovered();
  const router = useRouter();
  const { items, register, replies: shared, open: compose } = usePublishing();
  const { requireAuth } = usePrototypeState();
  const [sort, setSort] = useState<"Latest" | "Popular">("Latest");
  const [limit, setLimit] = useState(full ? Infinity : subject ? 4 : 5);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"thought" | "conversation">(
    full ? "conversation" : "thought",
  );
  const thinking = view === "thought";
  const viewingAll = full || (Boolean(at) && limit === Infinity);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const mine: Thread[] = items
    .filter(
      (item) =>
        subject &&
        [item.primary, ...(item.focus ?? [])].includes(titleRef(subject)) &&
        item.kind === view &&
        item.at?.season === at?.season &&
        item.at?.episode === at?.episode,
    )
    .map((item) => ({
      id: `mine-${item.id}`,
      headline: item.headline || item.body,
      body: item.headline ? item.body : undefined,
      username: "you",
      replies: shared.filter((reply) => reply.post === item.key).length,
      minutesAgo: 0,
      spoiler: item.spoiler,
      context:
        (item.kind === "thought" ? "Thought" : "Conversation") +
        (item.at
          ? ` · S${item.at.season}${item.at.episode ? ` E${item.at.episode}` : ""}`
          : ""),
    }));
  const isMine = (thread: Thread) => thread.id.startsWith("mine-");
  const needle = query.trim().toLowerCase();
  // Sample Thoughts are about a whole title, never a season or episode.
  const samples: Thread[] = at
    ? []
    : sampleThoughts
        .filter((item) => item.subject === subject)
        .map((item) => ({
          id: item.key,
          headline: item.body,
          username: item.username,
          replies: 0,
          minutesAgo: item.minutesAgo,
          spoiler: false,
          context: "Sample thought",
        }));
  const pool = [...mine, ...(thinking ? samples : threads)];
  const matches = pool.filter((thread) =>
    `${thread.headline} ${thread.body ?? ""}`.toLowerCase().includes(needle),
  );
  const sorted = matches.sort((a, b) =>
    thinking || sort === "Latest"
      ? a.minutesAgo - b.minutesAgo
      : b.replies - a.replies,
  );
  const count = (thread: Thread) => thread.replies;

  return (
    <section id="conversations" className="min-w-0 scroll-mt-32">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <DisplayText as="h2" className="text-[clamp(34px,5.2vw,90px)]">
          {heading}
        </DisplayText>
        <div className="flex flex-wrap gap-2">
          {(["thought", "conversation"] as const).map((kind) => (
            <button
              className={`min-h-11 border px-4 text-sm font-semibold ${kind === view ? "border-offscript-lime bg-offscript-lime text-[#171717]" : "border-[#4a4a4a] hover:border-offscript-lime"}`}
              key={kind}
              type="button"
              onClick={() => {
                const start = () =>
                  compose({
                    primary: subject ? titleRef(subject) : undefined,
                    kind,
                    at,
                  });
                requireAuth("share on Offscript", start);
              }}
            >
              {kind === "thought" ? "Share a thought" : "Start a conversation"}
            </button>
          ))}
        </div>
      </div>
      <div
        className="mt-5 flex gap-6 border-b border-[#3a3a3a]"
        role="group"
        aria-label="Community view"
      >
        {(["thought", "conversation"] as const).map((kind) => (
          <button
            aria-pressed={view === kind}
            className={`min-h-11 border-b-2 text-[17px] font-semibold ${view === kind ? "border-offscript-lime" : "border-transparent text-offscript-muted"}`}
            key={kind}
            type="button"
            onClick={() => setView(kind)}
          >
            {kind === "thought" ? "Thoughts" : "Conversations"}
          </button>
        ))}
      </div>
      {!thinking && (
        <>
          <div
            className="mt-3 flex flex-wrap items-center gap-5"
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
        </>
      )}
      {viewingAll && (
        <input
          type="search"
          aria-label="Search discussions"
          placeholder={`Search ${pool.length} ${view}s`}
          className={`${field} mt-4 w-full`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}
      <div className="mt-3">
        {sorted.length === 0 && (
          <p className="mono py-6">
            {needle
              ? "Nothing found. Try another search."
              : thinking
                ? "No thoughts yet. Be the first to share yours."
                : "No conversations yet. Start one."}
          </p>
        )}
        {sorted.slice(0, limit).map((thread, index) => {
          const hidden =
            thread.spoiler &&
            !revealed.has(thread.id) &&
            (isMine(thread)
              ? covered(items.find((item) => item.key === thread.id)!)
              : isHidden(thread));
          return (
            <article
              className={`border-t border-[#3a3a3a] py-6 first:border-t-0 ${!thinking && index % 3 === 1 ? "md:pl-24" : ""}`}
              key={thread.id}
            >
              {!thinking && (
                <p className="meta m-0 mb-2">
                  {thread.context}
                  {thread.spoiler && " · Spoilers"}
                </p>
              )}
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
                  className={`block text-left hover:text-offscript-lime ${thinking ? "max-w-[52ch] text-[20px] leading-snug" : `font-semibold leading-[1.15] tracking-[-.02em] ${index === 0 ? "text-[clamp(26px,3.6vw,44px)]" : "text-[clamp(20px,2.4vw,28px)]"}`}`}
                  type="button"
                  onClick={() => {
                    if (!isMine(thread))
                      register({
                        key: thread.id,
                        kind: view,
                        primary: subject ? titleRef(subject) : undefined,
                        at,
                        headline: thinking ? "" : thread.headline,
                        body: thinking ? thread.headline : (thread.body ?? ""),
                        spoiler: thread.spoiler,
                        username: thread.username,
                        seeds: sampleReplies,
                      });
                    router.push(`/conversations/${thread.id}`);
                  }}
                >
                  {thread.headline}
                </button>
              )}
              <p className="meta m-0 mt-2">
                @{thread.username} ·{" "}
                {count(thread) > 0 && `${count(thread)} replies · `}
                {formatDiscussionAge(thread.minutesAgo)}
                {thinking &&
                  ` · ${thread.context.replace(/^Thought( · )?/, "") || "Your thought"}`}
                {thinking && thread.spoiler && " · Spoilers"}
              </p>
            </article>
          );
        })}
      </div>
      {!thinking && !full && !at && subject && (
        <Link
          className="mono inline-block min-h-11 underline"
          href={`/discussions/${subject}`}
        >
          View all conversations ({pool.length})
        </Link>
      )}
      {sorted.length > limit && (thinking || at || !subject) && (
        <button
          className="mono min-h-11 underline"
          type="button"
          onClick={() => setLimit((value) => (subject ? Infinity : value + 5))}
        >
          {subject ? "View all discussions" : "More conversations"}
        </button>
      )}
    </section>
  );
}
