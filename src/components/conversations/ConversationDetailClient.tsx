"use client";

import { type FormEvent, useState } from "react";
import type { SocialConversation } from "@/lib/types/social";
import type { Title } from "@/lib/types/title";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import { communityPeople } from "@/lib/data/community";
import { DisplayText } from "@/components/shared/DisplayText";
import { AccentButton } from "@/components/shared/AccentButton";
import { AuthDialog } from "@/components/overlays/AuthDialog";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

export function ConversationDetailClient({
  conversation,
  title,
}: {
  conversation: SocialConversation;
  title?: Title;
}) {
  const { loggedIn, setLoggedIn } = usePrototypeState();
  const [authOpen, setAuthOpen] = useState(false);
  const [replies, setReplies] = useState<{ text: string; spoiler: boolean }[]>([]);
  const [pendingReply, setPendingReply] = useState<{ text: string; spoiler: boolean } | null>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = data.get("reply");
    if (typeof text !== "string" || !text.trim()) return;
    if (!loggedIn) {
      setPendingReply({
        text: text.trim(),
        spoiler: data.get("spoiler") === "on",
      });
      setAuthOpen(true);
      return;
    }
    setReplies((current) => [
      ...current,
      { text: text.trim(), spoiler: data.get("spoiler") === "on" },
    ]);
    form.reset();
  };

  return (
    <>
      <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
        <p className="mono text-offscript-lime">
          Discussion about {title?.name ?? "OFFSCRIPT"}
        </p>
        <DisplayText
          as="h1"
          className="my-4 max-w-[20ch] text-[clamp(44px,8vw,110px)]"
        >
          {conversation.headline}
        </DisplayText>
        <p className="mono">
          @{conversation.username} · {formatDiscussionAge(conversation.minutesAgo)} ·{" "}
          {conversation.replies + replies.length} replies
        </p>
        {conversation.spoiler && (
          <p className="mono mt-6 text-offscript-lime">
            Spoiler boundary. Replies below can discuss the full context.
          </p>
        )}
        <div className="mt-8 max-w-[720px]">
          {[
            "Same. I had to sit in silence for ten minutes.",
            "Hard disagree, but I respect it.",
            "This is the take I was looking for.",
          ].map((reply, index) => (
            <p className="border-t border-[#333] py-3" key={reply}>
              <span className="mono">@{communityPeople[index].username}</span>
              <br />
              {reply}
            </p>
          ))}
          {replies.map((reply, index) => (
            <p className="border-t border-[#333] py-3" key={`${reply.text}-${index}`}>
              <span className="mono">@you</span>
              {reply.spoiler && <span className="mono ml-2 text-offscript-lime">spoiler</span>}
              <br />
              {reply.text}
            </p>
          ))}
        </div>
        <p className="mono mt-5">Showing sample replies and yours.</p>
        <form className="mt-4 flex max-w-[720px] gap-2 max-md:flex-col" onSubmit={submit}>
          <input
            className="min-w-0 flex-1 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit"
            name="reply"
            required
            placeholder="Add your take. No review required."
          />
          <label className="mono flex items-center gap-2">
            <input name="spoiler" type="checkbox" />
            Spoiler
          </label>
          <AccentButton square type="submit">
            {loggedIn ? "Reply" : "Sign in to reply"}
          </AccentButton>
        </form>
      </main>
      {authOpen && (
        <AuthDialog
          mode="join"
          onClose={() => setAuthOpen(false)}
          onSuccess={() => {
            setLoggedIn(true);
            if (pendingReply) {
              setReplies((current) => [...current, pendingReply]);
              setPendingReply(null);
            }
            setAuthOpen(false);
          }}
        />
      )}
    </>
  );
}
