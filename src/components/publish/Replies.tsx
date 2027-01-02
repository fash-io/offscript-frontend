"use client";

import { useState, type FormEvent } from "react";
import {
  usePublishing,
  type Post,
  type Reply,
} from "@/components/publish/Publishing";
import { useCovered } from "@/components/publish/useCovered";

/** Replies to any post, nested one level at most. */
export function Replies({
  post,
}: {
  post: Pick<Post, "key" | "primary" | "focus" | "at" | "seeds">;
}) {
  const id = post.key;
  const { replies, addReply, toggleLike } = usePublishing();
  const covered = useCovered();
  const [sort, setSort] = useState<"Latest" | "Popular">("Latest");
  const [target, setTarget] = useState<Reply | null>(null);
  const [revealed, setRevealed] = useState<string[]>([]);
  const [error, setError] = useState("");
  const thread = [
    ...(post.seeds ?? []).map(([username, body, spoiler], index) => ({
      id: -index - 1,
      post: id,
      parent: null,
      body: String(body),
      username: String(username),
      spoiler: spoiler === true,
      liked: false,
      created: 0,
    })),
    ...replies
      .filter((reply) => reply.post === id)
      .map((reply) => ({ ...reply, username: "you" })),
  ];
  const childrenOf = (parent: number) =>
    thread.filter((reply) => reply.parent === parent);
  const score = (reply: Reply) =>
    Number(reply.liked) + childrenOf(reply.id).length;
  const top = thread
    .filter((reply) => reply.parent === null)
    .sort((a, b) =>
      sort === "Popular" ? score(b) - score(a) || b.id - a.id : b.id - a.id,
    );

  const guard = (key: string, spoiler: boolean, body: string) =>
    covered({ ...post, spoiler }) && !revealed.includes(key) ? (
      <button
        type="button"
        className="min-h-11 underline"
        onClick={() => setRevealed([...revealed, key])}
      >
        Reveal spoiler
      </button>
    ) : (
      <p className="my-2 whitespace-pre-wrap leading-relaxed">{body}</p>
    );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = String(data.get("reply")).trim();
    if (!body) return setError("Write your reply first.");
    // A reply to a nested reply joins the same parent, so depth never passes one.
    addReply({
      post: id,
      parent: target ? (target.parent ?? target.id) : null,
      body,
      spoiler: data.has("spoiler"),
    });
    event.currentTarget.reset();
    setTarget(null);
    setError("");
  };

  const row = (reply: Reply) => {
    const answered = thread.find((entry) => entry.id === reply.parent);
    return (
      <div className="border-t border-white/15 py-4">
        <p className="font-mono text-xs text-offscript-muted">
          @{"username" in reply ? String(reply.username) : "you"}
          {answered && ` · replying to @${answered.username}`}
        </p>
        {guard(`r${reply.id}`, reply.spoiler, reply.body)}
        <div className="flex gap-5 text-sm">
          {reply.id > 0 && (
            <button
              type="button"
              className="min-h-11"
              aria-pressed={reply.liked}
              onClick={() => toggleLike(reply.id)}
            >
              {reply.liked ? "Liked · 1" : "Like"}
            </button>
          )}
          <button
            type="button"
            className="min-h-11"
            onClick={() => setTarget(reply)}
          >
            Reply
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="[overflow-wrap:anywhere]">
      <form onSubmit={submit} className="mt-8 grid gap-3">
        {target && (
          <p className="text-sm">
            Replying: “
            {target.spoiler ? "spoiler reply" : target.body.slice(0, 60)}”{" "}
            <button
              type="button"
              className="underline"
              onClick={() => setTarget(null)}
            >
              Cancel
            </button>
          </p>
        )}
        <textarea
          name="reply"
          rows={3}
          aria-label="Your reply"
          className="w-full border border-white/20 bg-transparent p-3"
        />
        <label className="flex gap-2">
          <input type="checkbox" name="spoiler" /> Contains spoilers
        </label>
        {error && <p role="alert">{error}</p>}
        <button
          type="submit"
          className="justify-self-start bg-[#D8FF3E] px-5 py-2 text-[#171717]"
        >
          Post reply
        </button>
      </form>

      <div className="mt-8 flex gap-5" role="group" aria-label="Sort replies">
        {(["Latest", "Popular"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={sort === value}
            onClick={() => setSort(value)}
            className="min-h-11 border-b-2 border-transparent aria-pressed:border-[#D8FF3E]"
          >
            {value}
          </button>
        ))}
      </div>
      {top.length === 0 && (
        <p className="py-6">No replies yet. Be the first.</p>
      )}
      {top.map((reply) => (
        <div key={reply.id}>
          {row(reply)}
          <div className="border-l border-white/15 pl-4">
            {childrenOf(reply.id).map((child) => (
              <div key={child.id}>{row(child)}</div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
