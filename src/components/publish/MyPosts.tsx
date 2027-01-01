"use client";

import Link from "next/link";
import { useState } from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { useCovered } from "@/components/publish/useCovered";
import { usePublishing } from "@/components/publish/Publishing";
import { subjectNames, type SubjectRef } from "@/lib/data/subjects";

/** The member's own Thoughts and Conversations, newest first. */
export function MyPosts({ share = false, about, only, promptOnly = false }: { share?: boolean; promptOnly?: boolean; about?: SubjectRef; only?: "thought" | "conversation" }) {
  const { items, replies, open } = usePublishing();
  const covered = useCovered();
  const { requireAuth } = usePrototypeState();
  const [tab, setTab] = useState<"thought" | "conversation" | "reply">("thought");
  const shown = about
    ? items.filter((item) => item.primary === about || item.focus?.includes(about))
    : share
      ? items
      : items.filter((item) => item.kind === (only ?? tab));
  if ((about || only) && shown.length === 0) return null;

  return (
    <section aria-label="Your posts" className="[overflow-wrap:anywhere]">
      {share && (
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <button type="button" className="min-h-11 flex-1 border border-white/20 px-4 text-left" onClick={() => requireAuth("share on Offscript", () => open())}>
            What stayed with you?
          </button>
          <button type="button" className="min-h-11 underline" onClick={() => requireAuth("start a conversation", () => open({ kind: "conversation" }))}>
            Start a conversation
          </button>
        </div>
      )}
      {!share && !about && !only && (
        <div role="group" aria-label="Your activity" className="flex flex-wrap gap-5">
          {([["thought", "Thoughts"], ["conversation", "Conversations"], ["reply", "Replies"]] as const).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)} className="min-h-11 border-b-2 border-transparent aria-pressed:border-[#D8FF3E]">{label}</button>
          ))}
        </div>
      )}
      {!share && !about && !only && (tab === "reply" ? replies.length : shown.length) === 0 && <p className="py-4">Nothing here yet.</p>}
      {!share && !about && !only && tab === "reply" &&
        replies.map((reply) => (
          <Link key={reply.id} href={`/conversations/${reply.post}`} className="block border-t border-white/15 py-4 no-underline">
            {reply.spoiler ? "Spoiler reply, open to view." : reply.body}
          </Link>
        ))}
      {!promptOnly && shown.map((item) => (
        <Link key={item.id} href={`/conversations/mine-${item.id}`} className="block border-t border-white/15 py-4 no-underline">
          <span className="font-mono text-xs uppercase text-[#D8FF3E]">
            {item.kind} · You{item.primary && ` · ${subjectNames(item.primary, item.focus)}`}
          </span>
          <span className="mt-2 block text-lg">
            {covered(item) ? "Spoiler, open to reveal." : item.headline || item.body}
          </span>
        </Link>
      ))}
    </section>
  );
}
