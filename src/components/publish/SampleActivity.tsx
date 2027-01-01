"use client";

import { useRouter } from "next/navigation";
import { usePublishing } from "@/components/publish/Publishing";
import { titleRef } from "@/lib/data/subjects";

export const sampleThoughts = [
  { key: "sample-thought-1", subject: "nosferatu", title: "Nosferatu", username: "dami.d", name: "Dami Dosunmu", minutesAgo: 45, body: "A shadow on a staircase still does more than most effects budgets." },
  { key: "sample-thought-2", subject: "metropolis", title: "Metropolis", username: "yinka.reels", name: "Yinka Bello", minutesAgo: 200, body: "I watched Metropolis for the sets and stayed for the faces." },
];

/** A clearly labelled sample Thought: the words first, then who and what. */
export function SampleThought({ thought }: { thought: (typeof sampleThoughts)[number] }) {
  const router = useRouter();
  const { register } = usePublishing();

  return (
    <button
      type="button"
      className="block w-full py-5 text-left"
      onClick={() => {
        register({ ...thought, primary: titleRef(thought.subject), kind: "thought", headline: "", spoiler: false });
        router.push(`/conversations/${thought.key}`);
      }}
    >
      <span className="block max-w-[46ch] text-[20px] leading-snug">{thought.body}</span>
      <span className="meta mt-2 block">
        {thought.name} on {thought.title} · Sample thought
      </span>
    </button>
  );
}
