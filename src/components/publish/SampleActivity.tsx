"use client";

import { useRouter } from "next/navigation";
import { usePublishing } from "@/components/publish/Publishing";
import { titleRef } from "@/lib/data/subjects";

const thoughts = [
  { key: "sample-thought-1", subject: "nosferatu", username: "dami.d", body: "A shadow on a staircase still does more than most effects budgets." },
  { key: "sample-thought-2", subject: "metropolis", username: "yinka.reels", body: "I watched Metropolis for the sets and stayed for the faces." },
];

/** Clearly labelled sample Thoughts for the For You feed. */
export function SampleActivity() {
  const router = useRouter();
  const { register } = usePublishing();

  return thoughts.map((thought) => (
    <button
      key={thought.key}
      type="button"
      className="block w-full border-t border-white/15 py-4 text-left no-underline"
      onClick={() => {
        register({ ...thought, primary: titleRef(thought.subject), kind: "thought", headline: "", spoiler: false });
        router.push(`/conversations/${thought.key}`);
      }}
    >
      <span className="block font-mono text-xs uppercase text-offscript-muted">
        Sample · Thought · @{thought.username} · {thought.subject}
      </span>
      <span className="mt-2 block text-lg">{thought.body}</span>
    </button>
  ));
}
