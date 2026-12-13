"use client";

import { useMemo, useState, type FormEvent } from "react";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import { socialConversations } from "@/lib/data/community";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";
import { AccentButton } from "@/components/shared/AccentButton";
import { DisplayText } from "@/components/shared/DisplayText";

type FilmConversationsProps = { title: Title };
type FilmDiscussion = {
  id: string;
  headline: string;
  titleSlug: string;
  username: string;
  replies: number;
  minutesAgo: number;
  category: "hl" | "tr" | "rc";
  spoiler?: boolean;
};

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

const labels = [
  { category: "hl", label: "Community highlights" },
  { category: "tr", label: "Trending now" },
  { category: "rc", label: "Recent" },
] as const;

export function FilmConversations({ title }: FilmConversationsProps) {
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [selected, setSelected] = useState<FilmDiscussion | null>(null);
  const [composing, setComposing] = useState(false);
  const [posted, setPosted] = useState<FilmDiscussion[]>([]);
  const [replies, setReplies] = useState<Record<string, string[]>>({});

  const discussions = useMemo(() => {
    const slug = slugify(title.name);
    const featured = prompts.map(
      (prompt, index): FilmDiscussion => ({
        id: `${slug}-prompt-${index}`,
        headline: prompt.headline
          .replaceAll("{title}", title.name)
          .replaceAll("{year}", String(title.year)),
        titleSlug: slug,
        username: [
          "maro.k",
          "tola_3am",
          "yinka.reels",
          "dami.d",
          "sade.s",
          "ife_watches",
        ][(index + title.year) % 6],
        replies: 30 + ((index * 47 + title.year) % 260),
        minutesAgo:
          prompt.category === "rc"
            ? 5 + ((index * 29) % 300)
            : prompt.category === "tr"
              ? 60 + ((index * 19) % 500)
              : 700 + ((index * 23) % 900),
        category: prompt.category,
        spoiler: prompt.spoiler,
      }),
    );
    return [
      ...featured,
      ...socialConversations
        .filter((item) => item.titleSlug === slug && !item.spoiler)
        .map((item) => ({
          ...item,
          category: item.replies > 100 ? ("tr" as const) : ("rc" as const),
        })),
      ...posted,
    ];
  }, [posted, title]);

  const addReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const form = event.currentTarget;
    const value = new FormData(form).get("reply");
    if (typeof value !== "string" || !value.trim()) return;
    setReplies((current) => ({
      ...current,
      [selected.id]: [...(current[selected.id] ?? []), value.trim()],
    }));
    form.reset();
  };

  const addConversation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const headline = new FormData(form).get("headline");
    if (typeof headline !== "string" || !headline.trim()) return;
    setPosted((current) => [
      {
        id: `${slugify(title.name)}-local-${Date.now()}`,
        headline: headline.trim(),
        titleSlug: slugify(title.name),
        username: "you",
        replies: 0,
        minutesAgo: 0,
        category: "rc",
        spoiler: new FormData(form).get("spoilers") === "on",
      },
      ...current,
    ]);
    setComposing(false);
  };

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <DisplayText as="h2" className="text-[clamp(30px,5.2vw,90px)]">
          Talk about it
        </DisplayText>
        <AccentButton
          square
          className="max-md:flex-1"
          type="button"
          onClick={() => setComposing(true)}
        >
          Start a conversation
        </AccentButton>
      </div>
      {labels.map((group, i) => {
        const items = discussions
          .filter((item) => item.category === group.category)
          .sort((left, right) =>
            group.category === "tr"
              ? right.replies - left.replies
              : group.category === "rc"
                ? left.minutesAgo - right.minutesAgo
                : 0,
          )
          .slice(0, 3);
        return (
          <div key={group.category} className="px-3">
            <p className="mono mt-9 text-offscript-lime">{group.label}</p>
            {items.map((item, index) => {
              const hidden = Boolean(item.spoiler && !revealed.has(item.id));
              return (
                <div
                  className={`flex items-start gap-5 border-t border-[#3a3a3a] py-[22px] ${(3 * i + index) % 2 ? "md:flex-row-reverse md:text-right" : ""}`}
                  key={item.id}
                >
                  <button
                    className={`grid max-w-[60ch] gap-2 inherit max-md:text-left ${(3 * i + index) % 2 ? "md:text-right" : "text-left"}`}
                    type="button"
                    onClick={() =>
                      hidden
                        ? setRevealed((current) =>
                            new Set(current).add(item.id),
                          )
                        : setSelected(item)
                    }
                  >
                    <q
                      className={`text-[clamp(20px,2.6vw,32px)] font-semibold leading-[1.15] tracking-[-.02em] [quotes:none] ${hidden ? "blur-[7px] transition-[filter] hover:blur-[5px]" : ""}`}
                    >
                      {item.headline}
                    </q>
                    <span className="mono">
                      @{item.username} ·{" "}
                      {item.replies + (replies[item.id]?.length ?? 0)} replies ·{" "}
                      {formatDiscussionAge(item.minutesAgo)}
                      {item.spoiler ? " · Spoilers" : " · Spoiler-free"}
                      {hidden && (
                        <span className="text-offscript-lime">
                          {" "}
                          · Click to reveal
                        </span>
                      )}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        );
      })}
      {(selected || composing) && (
        <div
          className="fixed inset-0 z-[85] bg-[rgba(10,10,10,0.55)]"
          role="presentation"
          onMouseDown={() => {
            setSelected(null);
            setComposing(false);
          }}
        >
          <dialog
            className="fixed left-1/2 top-1/2 m-0 max-h-[90vh] w-[min(760px,92vw)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-md border-0 bg-offscript-surface p-0 text-offscript-text backdrop:bg-transparent"
            open
            aria-label={composing ? "Start a conversation" : "Conversation"}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="sticky top-0 z-[2] float-right mx-4 mt-3.5 border-b-2 border-offscript-lime bg-offscript-surface p-1 font-mono text-xs font-medium uppercase"
              type="button"
              onClick={() => {
                setSelected(null);
                setComposing(false);
              }}
            >
              Close
            </button>
            {composing ? (
              <form className="grid gap-3.5 p-7" onSubmit={addConversation}>
                <p className="mono">
                  New conversation · {title.name} ({title.year})
                </p>
                <input
                  className="min-w-0 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit"
                  name="headline"
                  required
                  maxLength={120}
                  placeholder="Say it in a sentence"
                />
                <textarea
                  className="min-w-0 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit"
                  name="body"
                  rows={4}
                  placeholder="More, if you want. No review required."
                />
                <label className="mono leading-[1.5]">
                  <input
                    className="accent-offscript-lime"
                    name="spoilers"
                    type="checkbox"
                  />{" "}
                  This contains spoilers
                </label>
                <AccentButton square type="submit">
                  Post
                </AccentButton>
              </form>
            ) : selected ? (
              <div className="grid gap-4 p-7">
                <p className="mono ctx">
                  Discussion about {title.name} · @{selected.username}
                </p>
                <h3 className="m-0 mt-1.5 font-sans text-[26px] font-semibold leading-[1.15]">
                  {selected.headline}
                </h3>
                <p className="mono">
                  {selected.replies + (replies[selected.id]?.length ?? 0)}{" "}
                  replies · {formatDiscussionAge(selected.minutesAgo)}
                </p>
                {[
                  "Same. I had to sit in silence for ten minutes.",
                  "Hard disagree, but I respect it.",
                  "This is the take I was looking for.",
                ].map((reply, index) => (
                  <p className="m-0 border-t border-[#333] py-3" key={reply}>
                    <span className="mono">
                      @{["sade.s", "dami.d", "maro.k"][index]}
                    </span>
                    <br />
                    {reply}
                  </p>
                ))}
                {(replies[selected.id] ?? []).map((reply, index) => (
                  <p
                    className="m-0 border-t border-[#333] py-3"
                    key={`${selected.id}-${index}`}
                  >
                    <span className="mono">@you</span>
                    <br />
                    {reply}
                  </p>
                ))}
                <p className="mono">Showing sample replies and yours.</p>
                <form
                  className="flex gap-2 max-md:flex-col"
                  onSubmit={addReply}
                >
                  <input
                    className="min-w-0 flex-1 rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3 text-inherit"
                    name="reply"
                    required
                    placeholder="Add your take. No review required."
                  />
                  <AccentButton square type="submit">
                    Reply
                  </AccentButton>
                </form>
              </div>
            ) : null}
          </dialog>
        </div>
      )}
    </section>
  );
}
