"use client";

import Link from "next/link";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { useCovered } from "@/components/publish/useCovered";
import { usePublishing } from "@/components/publish/Publishing";

/** The member's own Thoughts and Conversations, newest first. */
export function MyPosts({ share = false }: { share?: boolean }) {
  const { items, open } = usePublishing();
  const covered = useCovered();
  const { requireAuth } = usePrototypeState();

  return (
    <section aria-label="Your posts" className="[overflow-wrap:anywhere]">
      {share && (
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <button type="button" className="min-h-11 flex-1 border border-white/20 px-4 text-left" onClick={() => requireAuth("share on Offscript", () => open())}>
            Share something
          </button>
          <button type="button" className="min-h-11 underline" onClick={() => requireAuth("start a conversation", () => open("", "conversation"))}>
            Start a conversation
          </button>
        </div>
      )}
      {items.map((item) => (
        <Link key={item.id} href={`/conversations/mine-${item.id}`} className="block border-t border-white/15 py-4 no-underline">
          <span className="font-mono text-xs uppercase text-[#D8FF3E]">
            {item.kind} · You{item.topic && ` · ${item.topic}`}{item.subject && ` · ${item.subject.replaceAll("-", " ")}`}
          </span>
          <span className="mt-2 block text-lg">
            {covered(item) ? "Spoiler, open to reveal." : item.headline || item.body}
          </span>
        </Link>
      ))}
    </section>
  );
}
