"use client";

import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import {
  ConversationThreads,
  type Thread,
} from "@/components/title/ConversationThreads";
import { socialConversations } from "@/lib/data/community";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

const prompts = [
  {
    headline:
      "The first ten minutes of {title} say more than most whole films.",
    category: "hl",
    spoiler: false,
  },
  {
    headline: "What {title} gets right about silence, and why it still works.",
    category: "hl",
    spoiler: false,
  },
  {
    headline:
      "Watched {title} with an audience for the first time. Different film.",
    category: "hl",
    spoiler: false,
  },
  {
    headline: "The ending of {title}, and why I changed my mind.",
    category: "tr",
    spoiler: true,
  },
  {
    headline: "Is {title} better than its reputation, or exactly as good?",
    category: "tr",
    spoiler: false,
  },
  {
    headline: "Which scene in {title} do you keep thinking about?",
    category: "tr",
    spoiler: false,
  },
  {
    headline: "Just finished {title}. Where do I even start?",
    category: "rc",
    spoiler: false,
  },
  {
    headline: "Nobody mentions the {year} detail in {title}. Spoilers.",
    category: "rc",
    spoiler: true,
  },
] as const;

const users = [
  "maro.k",
  "tola_3am",
  "yinka.reels",
  "dami.d",
  "sade.s",
  "ife_watches",
];
const sampleReplies = [
  ["sade.s", "Same. I had to sit in silence for ten minutes."],
  ["dami.d", "Hard disagree, but I respect it."],
  ["maro.k", "This is the take I was looking for."],
] as const;

export function FilmConversations({
  title,
  full,
}: {
  title: Title;
  full?: boolean;
}) {
  const { titles } = usePrototypeState();
  const slug = slugify(title.name);
  const context = "About the film";

  const threads: Thread[] = [
    ...socialConversations
      .filter((item) => item.titleSlug === slug)
      .map((item) => ({ ...item, spoiler: Boolean(item.spoiler), context })),
    ...prompts.map((prompt, index) => ({
      id: `${slug}-prompt-${index}`,
      headline: prompt.headline
        .replaceAll("{title}", title.name)
        .replaceAll("{year}", String(title.year)),
      username: users[(index + title.year) % users.length],
      replies: 30 + ((index * 47 + title.year) % 260),
      minutesAgo: 20 + ((index * 290) % 1900),
      spoiler: prompt.spoiler,
      context,
    })),
  ];

  return (
    <ConversationThreads
      about={`${title.name} (${title.year})`}
      heading="What people are saying"
      subject={slug}
      full={full}
      // Marking the film watched lifts its spoiler covers.
      isHidden={() => !titles.watched.has(slug)}
      sampleReplies={sampleReplies}
      threads={threads}
    />
  );
}
