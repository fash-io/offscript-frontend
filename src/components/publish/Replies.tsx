"use client";

import { useEffect, useRef, useState } from "react";
import {
  usePublishing,
  type Post,
  type Reply,
} from "@/components/publish/Publishing";
import { ReplyComposer } from "@/components/publish/ReplyComposer";
import { useCovered } from "@/components/publish/useCovered";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

/** Replies shown in a thread before it is expanded. */
const RECENT = 2;

type Entry = Reply & {
  username: string;
  minutes: number;
  reactions: number;
};

/** Main replies, each with one level of replies beneath. Never deeper. */
export function Replies({
  post,
}: {
  post: Pick<
    Post,
    "key" | "primary" | "focus" | "at" | "seeds" | "sampleThread"
  >;
}) {
  const id = post.key;
  const { replies, addReply, toggleLike } = usePublishing();
  const covered = useCovered();
  const [sort, setSort] = useState<"Most Relevant" | "Newest">("Most Relevant");
  const [target, setTarget] = useState<Entry | null>(null);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<number[]>([]);
  const [posted, setPosted] = useState<number | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const rows = useRef(new Map<number, HTMLElement>());

  // Seeded samples take negative ids; the member's replies are positive.
  const seedId = (index: number) => -index - 1;
  const samples =
    post.sampleThread ??
    (post.seeds ?? []).map(([username, body, spoiler]) => ({
      username,
      body,
      spoiler: spoiler === true,
    }));
  const thread: Entry[] = [
    ...samples.map((sample, index) => ({
      id: seedId(index),
      post: id,
      parent: "parent" in sample ? seedId(sample.parent!) : null,
      replyTo: "replyTo" in sample ? seedId(sample.replyTo!) : undefined,
      username: sample.username,
      body: sample.body,
      spoiler: sample.spoiler === true,
      minutes: "minutes" in sample ? sample.minutes! : 60,
      reactions: "reactions" in sample ? sample.reactions! : 0,
      liked: false,
      created: 0,
    })),
    ...replies
      .filter((reply) => reply.post === id)
      .map((reply) => ({
        ...reply,
        username: "you",
        minutes: 0,
        reactions: 0,
      })),
  ];
  const oldestFirst = (a: Entry, b: Entry) =>
    a.created && b.created
      ? a.id - b.id
      : a.created - b.created || b.minutes - a.minutes;
  const childrenOf = (parent: number) =>
    thread.filter((reply) => reply.parent === parent).sort(oldestFirst);
  const score = (reply: Entry) =>
    reply.reactions + Number(reply.liked) + childrenOf(reply.id).length * 10;
  const top = thread
    .filter((reply) => reply.parent === null)
    .sort((a, b) =>
      sort === "Most Relevant"
        ? score(b) - score(a) || oldestFirst(b, a)
        : oldestFirst(b, a),
    );

  const hidden = (reply: Entry) =>
    covered({ ...post, spoiler: reply.spoiler }) &&
    !revealed.includes(`r${reply.id}`);

  // A new reply may sort far down the page, so bring it into view.
  useEffect(() => {
    if (posted === null) return;
    const newest = Math.max(
      0,
      ...replies.filter((reply) => reply.post === id).map((reply) => reply.id),
    );
    rows.current.get(newest)?.scrollIntoView({ block: "nearest" });
  }, [posted, replies, id]);

  const replyTo = (reply: Entry) => {
    setTarget(reply);
    // Focus inside the tap, or a phone won't open its keyboard.
    box.current?.focus();
    // Once the box has grown, keep the reply being answered above it.
    setTimeout(() => {
      const form = box.current?.form;
      const row = rows.current.get(reply.id);
      if (!form || !row || getComputedStyle(form).position !== "fixed") return;
      const overlap =
        row.getBoundingClientRect().bottom - form.getBoundingClientRect().top;
      if (overlap > -8) window.scrollBy({ top: overlap + 8 });
    }, 60);
  };

  const submit = (body: string, spoiler: boolean) => {
    // Answering a nested reply stays in its thread, so depth never passes one.
    addReply({
      post: id,
      parent: target ? (target.parent ?? target.id) : null,
      replyTo: target?.id,
      body,
      spoiler,
    });
    setPosted((count) => (count ?? 0) + 1);
    setTarget(null);
  };

  const row = (reply: Entry) => {
    const nested = reply.parent !== null;
    // Only set when the reply answers someone other than the main reply.
    const other =
      nested && reply.replyTo !== reply.parent
        ? thread.find((entry) => entry.id === reply.replyTo)
        : undefined;
    return (
      <div
        ref={(node) => {
          if (node) rows.current.set(reply.id, node);
          else rows.current.delete(reply.id);
        }}
        className={`scroll-mt-24 ${nested ? "pt-3" : "pt-4"}`}
      >
        <p className="m-0 flex flex-wrap items-baseline gap-x-2 text-sm">
          <b className={nested ? "font-medium" : "font-semibold"}>
            @{reply.username}
          </b>
          {other && (
            <span className="text-offscript-muted">
              replying to{" "}
              <b className="font-medium text-offscript-lime">
                @{other.username}
              </b>
            </span>
          )}
          <span className="font-mono text-xs text-offscript-muted">
            {reply.created ? "just now" : formatDiscussionAge(reply.minutes)}
          </span>
        </p>
        {other && (
          <p className="m-0 mt-1.5 truncate rounded-[3px] bg-offscript-surface px-3 py-2 text-[13px] text-offscript-muted">
            {hidden(other) ? "Spoiler reply" : other.body}
          </p>
        )}
        {hidden(reply) ? (
          <button
            type="button"
            className="min-h-11 underline"
            onClick={() => setRevealed([...revealed, `r${reply.id}`])}
          >
            Reveal spoiler
          </button>
        ) : (
          <p
            className={`my-1.5 whitespace-pre-wrap leading-relaxed ${nested ? "text-[15px]" : ""}`}
          >
            {reply.body}
          </p>
        )}
        <div className="flex gap-5 text-sm text-offscript-muted">
          {reply.id > 0 && (
            <button
              type="button"
              className="min-h-11 min-w-11 text-left"
              aria-pressed={reply.liked}
              onClick={() => toggleLike(reply.id)}
            >
              {reply.liked ? "Liked (1)" : "Like"}
            </button>
          )}
          <button
            type="button"
            className="min-h-11 min-w-11 text-left hover:text-offscript-text"
            aria-label={`Reply to @${reply.username}`}
            onClick={() => replyTo(reply)}
          >
            Reply
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="[overflow-wrap:anywhere]">
      <ReplyComposer
        boxRef={box}
        target={
          target && {
            username: target.username,
            excerpt: hidden(target) ? "spoiler reply" : target.body,
          }
        }
        onCancelTarget={() => setTarget(null)}
        onSubmit={submit}
      />

      <div
        className="mt-6 flex gap-5 max-[900px]:mt-2"
        role="group"
        aria-label="Sort replies"
      >
        {(["Most Relevant", "Newest"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={sort === value}
            onClick={() => setSort(value)}
            className="min-h-11 border-b-2 border-transparent text-sm text-offscript-muted aria-pressed:border-[#D8FF3E] aria-pressed:text-offscript-text"
          >
            {value}
          </button>
        ))}
      </div>
      {top.length === 0 && (
        <p className="py-6">No replies yet. Be the first.</p>
      )}
      {top.map((reply) => {
        const children = childrenOf(reply.id);
        const all = expanded.includes(reply.id);
        const shown = all ? children : children.slice(-RECENT);
        return (
          <div key={reply.id} className="border-t border-white/15 pb-2">
            {row(reply)}
            {children.length > 0 && (
              <div
                id={`thread-${id}-${reply.id}`}
                className="ml-1.5 border-l border-white/20 pl-4 sm:pl-5"
              >
                {children.length > RECENT && (
                  <button
                    type="button"
                    aria-expanded={all}
                    aria-controls={`thread-${id}-${reply.id}`}
                    className="min-h-11 text-sm font-medium underline decoration-offscript-lime underline-offset-4"
                    onClick={() =>
                      setExpanded(
                        all
                          ? expanded.filter((item) => item !== reply.id)
                          : [...expanded, reply.id],
                      )
                    }
                  >
                    {all
                      ? "Show recent only"
                      : `View all ${children.length} replies`}
                  </button>
                )}
                {shown.map((child) => (
                  <div key={child.id}>{row(child)}</div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
