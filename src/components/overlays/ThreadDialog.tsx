"use client";

import type { FormEvent } from "react";
import type { Title } from "@/lib/types/title";
import { Artwork } from "@/components/media/Artwork";
import { AccentButton } from "@/components/shared/AccentButton";

type ThreadDialogProps = {
  title: Title;
  headline: string;
  user: string;
  replies: string[];
  loggedIn: boolean;
  onClose: () => void;
  onJoin: () => void;
  onReply: (reply: string) => void;
};

export function ThreadDialog({
  title,
  headline,
  user,
  replies,
  loggedIn,
  onClose,
  onJoin,
  onReply,
}: ThreadDialogProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!loggedIn) {
      onJoin();
      return;
    }
    const form = event.currentTarget;
    const input = new FormData(form).get("reply");
    if (typeof input === "string" && input.trim()) onReply(input.trim());
    form.reset();
  };

  return (
    <div
      className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]"
      role="presentation"
      onMouseDown={onClose}
    >
      <dialog
        open
        className="fixed left-1/2 top-1/2 m-0 max-h-[90vh] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="grid gap-4 p-7">
          <div className="grid grid-cols-[76px_1fr] items-start gap-4 max-md:grid-cols-[60px_1fr]">
            <Artwork title={title} />
            <div>
              <p className="mono">
                on {title.name} · {user}
              </p>
              <h3 className="m-0 mt-1.5 font-sans text-[26px] font-semibold leading-[1.15]">
                {headline}
              </h3>
            </div>
          </div>
          <div>
            {[
              ["@sade.s", "Same. I had to sit in silence for ten minutes."],
              ["@dami.d", "Hard disagree, but I respect it."],
              ["@maro.k", "This is the take I was looking for."],
              ...replies.map((reply) => ["@you", reply]),
            ].map(([name, reply], index) => (
              <p
                className="m-0 border-t border-[#333] py-3"
                key={`${name}-${index}`}
              >
                <span className="mono">{name}</span>
                <br />
                {reply}
              </p>
            ))}
          </div>
          <form className="flex gap-2 max-md:flex-col" onSubmit={handleSubmit}>
            <input
              className="min-w-0 flex-1 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit"
              name="reply"
              required
              placeholder={
                loggedIn
                  ? "Add your take. No review required."
                  : "Sign in to reply"
              }
            />
            <AccentButton type="submit">
              {loggedIn ? "Reply" : "Join to reply"}
            </AccentButton>
          </form>
        </div>
      </dialog>
    </div>
  );
}
