"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useCovered } from "@/components/publish/useCovered";
import { usePublishing } from "@/components/publish/Publishing";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { AccentButton } from "@/components/shared/AccentButton";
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
  const viewingAll = full || (Boolean(at) && limit === Infinity);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const mine: Thread[] = items
    .filter((item) => subject && [item.primary, ...(item.focus ?? [])].includes(titleRef(subject)) && (!at || (item.at?.season === at.season && (!at.episode || item.at.episode === at.episode))))
    .map((item) => ({
      id: `mine-${item.id}`,
      headline: item.headline || item.body,
      body: item.headline ? item.body : undefined,
      username: "you",
      replies: shared.filter((reply) => reply.post === item.key).length,
      minutesAgo: 0,
      spoiler: item.spoiler,
      context: (item.kind === "thought" ? "Thought" : "Conversation") + (item.at ? ` · S${item.at.season}${item.at.episode ? ` E${item.at.episode}` : ""}` : ""),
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
    thread.replies;

  return (
    <section id="conversations" className="min-w-0 scroll-mt-32">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <DisplayText as="h2" className="text-[clamp(34px,5.2vw,90px)]">
          {heading}
        </DisplayText>
          <div className="flex flex-wrap gap-3 max-md:w-full">
            {(["thought", "conversation"] as const).map((kind) => (
              <AccentButton
                square
                className="max-md:w-full"
                key={kind}
                type="button"
                onClick={() => {
                  const start = () => compose({ primary: subject ? titleRef(subject) : undefined, kind, at });
                  requireAuth("share on Offscript", start);
                }}
              >
                {kind === "thought" ? "Share a thought" : "Start a conversation"}
              </AccentButton>
            ))}
          </div>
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
          placeholder={`Search ${mine.length + threads.length} discussions`}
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
              ? covered(items.find((item) => item.key === thread.id)!)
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
                      register({ key: thread.id, kind: "conversation", primary: subject ? titleRef(subject) : undefined, at, headline: thread.headline, body: thread.body ?? "", spoiler: thread.spoiler, username: thread.username, seeds: sampleReplies });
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
      {!full && !at && subject && (
        <Link className="mono inline-block min-h-11 underline" href={`/discussions/${subject}`}>
          View all discussions ({mine.length + threads.length})
        </Link>
      )}
      {sorted.length > limit && (at || !subject) && (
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
