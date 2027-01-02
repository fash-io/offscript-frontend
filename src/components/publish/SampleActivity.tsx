"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ActivityRow } from "@/components/feed/ActivityRow";
import { usePublishing } from "@/components/publish/Publishing";
import { titleRef } from "@/lib/data/subjects";

export const sampleThoughts = [
  {
    key: "sample-thought-1",
    subject: "nosferatu",
    title: "Nosferatu",
    username: "dami.d",
    minutesAgo: 45,
    body: "A shadow on a staircase still does more than most effects budgets.",
  },
  {
    key: "sample-thought-2",
    subject: "metropolis",
    title: "Metropolis",
    username: "yinka.reels",
    minutesAgo: 200,
    body: "I watched Metropolis for the sets and stayed for the faces.",
  },
  {
    key: "sample-thought-3",
    subject: "the-general",
    title: "The General",
    username: "maro.k",
    minutesAgo: 10,
    body: "Every joke in The General is also a piece of engineering. That is why it still lands.",
  },
  {
    key: "sample-thought-4",
    subject: "the-kid",
    title: "The Kid",
    username: "sade.s",
    minutesAgo: 30,
    body: "Went in for the comedy, left thinking about that doorway.",
  },
];

/** A clearly labelled sample Thought: who, then the words themselves. */
export function SampleThought({
  thought,
}: {
  thought: (typeof sampleThoughts)[number];
}) {
  const router = useRouter();
  const { register } = usePublishing();

  return (
    <ActivityRow
      username={thought.username}
      action="shared a thought"
      minutesAgo={thought.minutesAgo}
    >
      <button
        type="button"
        className="mt-2 block max-w-[46ch] text-left text-[20px] leading-snug hover:text-offscript-lime"
        onClick={() => {
          register({
            ...thought,
            primary: titleRef(thought.subject),
            kind: "thought",
            headline: "",
            spoiler: false,
          });
          router.push(`/conversations/${thought.key}`);
        }}
      >
        {thought.body}
      </button>
      <p className="meta m-0 mt-1">
        <Link
          className="inline-block py-1 underline underline-offset-4"
          href={`/film/${thought.subject}`}
        >
          {thought.title}
        </Link>
      </p>
    </ActivityRow>
  );
}
