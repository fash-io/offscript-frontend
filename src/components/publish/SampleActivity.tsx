"use client";

import { useRouter } from "next/navigation";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { usePublishing } from "@/components/publish/Publishing";
import { titleRef } from "@/lib/data/subjects";
import { allConversations } from "@/lib/data/conversation-directory";

const followedReplies = [
  ["maro.k", "I came round on this after a second watch."],
  ["sade.s", "The quiet stretch is what makes it work for me."],
] as const;

const thoughts = [
  { key: "sample-thought-1", subject: "nosferatu", username: "dami.d", body: "A shadow on a staircase still does more than most effects budgets." },
  { key: "sample-thought-2", subject: "metropolis", username: "yinka.reels", body: "I watched Metropolis for the sets and stayed for the faces." },
];

/** Clearly labelled sample activity for the two Home feeds. */
export function SampleActivity({ tab }: { tab: "For You" | "Following" }) {
  const router = useRouter();
  const { register } = usePublishing();
  const { following } = usePrototypeState();
  const card = "block w-full border-t border-white/15 py-4 text-left no-underline";
  const label = "block font-mono text-xs uppercase text-offscript-muted";

  const entries =
    tab === "Following"
      ? followedReplies.flatMap(([username, body], index) => {
          const parent = allConversations[index];
          return following.has(username) && parent
            ? [{ id: username, meta: `Sample · @${username} replied to “${parent.headline}”`, body, go: () => router.push(`/conversations/${parent.id}`) }]
            : [];
        })
      : thoughts.map((thought) => ({
          id: thought.key,
          meta: `Sample · Thought · @${thought.username} · ${thought.subject}`,
          body: thought.body,
          go: () => {
            register({ ...thought, primary: titleRef(thought.subject), kind: "thought", headline: "", spoiler: false });
            router.push(`/conversations/${thought.key}`);
          },
        }));

  return entries.map((entry) => (
    <button key={entry.id} type="button" className={card} onClick={entry.go}>
      <span className={label}>{entry.meta}</span>
      <span className="mt-2 block text-lg">{entry.body}</span>
    </button>
  ));
}
