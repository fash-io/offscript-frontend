"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import { PageShell } from "@/components/app/PageShell";
import { EmptyState } from "@/components/app/EmptyState";
import { FollowButton } from "@/components/app/FollowButton";
import { SpoilerContent } from "@/components/app/SpoilerContent";
import { PreviewStateRegion } from "@/components/layout/PreviewStateBoundary";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { BackButton } from "@/components/navigation/BackButton";
import { communityPeople } from "@/lib/data/community";
import { allConversations } from "@/lib/data/conversation-directory";
import { formatDiscussionAge } from "@/lib/data/series-discussions";
import { titles } from "@/lib/data/titles";
import type { SocialConversation } from "@/lib/types/social";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

type Reply = {
  id: string;
  username: string;
  text: string;
  age: string;
  spoiler: boolean;
  reactionCount: number;
  quote?: { username: string; text: string };
};

const sampleReplies: Reply[] = [
  {
    id: "r1",
    username: "tola_3am",
    text: "Same. I needed ten minutes of silence before I could talk about it.",
    age: "1h",
    spoiler: false,
    reactionCount: 42,
  },
  {
    id: "r2",
    username: "sade.s",
    text: "@maro.k the ending hit me later, on the bus.",
    age: "55m",
    spoiler: false,
    reactionCount: 31,
    quote: {
      username: "maro.k",
      text: "What is the first film that made you go quiet",
    },
  },
  {
    id: "r3",
    username: "dami.d",
    text: "The last ten minutes change what the first hour meant.",
    age: "40m",
    spoiler: true,
    reactionCount: 57,
  },
  {
    id: "r4",
    username: "yinka.reels",
    text: "Hard disagree, but I respect the take.",
    age: "22m",
    spoiler: false,
    reactionCount: 12,
  },
];

export function ConversationDetailClient({
  conversation,
  title,
}: {
  conversation: SocialConversation;
  title?: Title;
}) {
  const [sort, setSort] = useState<"Relevant" | "Newest">("Relevant");
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [replyTo, setReplyTo] = useState<Reply | null>(null);
  const [newReplies, setNewReplies] = useState<Reply[]>([]);
  const [reportMessage, setReportMessage] = useState("");
  const {
    followedConversations,
    requireAuth,
    toggleConversationFollow,
  } = usePrototypeState();

  const person = communityPeople.find(
    (candidate) => candidate.username === conversation.username,
  );
  const replies = useMemo(() => {
    const result = [...sampleReplies, ...newReplies];
    if (sort === "Newest") {
      return result.reverse();
    }
    return result;
  }, [newReplies, sort]);
  const participantUsernames = useMemo(() => {
    return Array.from(
      new Set([
        conversation.username,
        ...replies.map((reply) => reply.username),
      ]),
    );
  }, [conversation.username, replies]);
  const related = allConversations
    .filter(
      (item) =>
        item.id !== conversation.id &&
        (item.titleSlug === conversation.titleSlug ||
          item.category === conversation.category),
    )
    .slice(0, 3);
  const followingConversation = followedConversations.has(conversation.id);

  const submitReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!replyText.trim()) return;
    const text = replyText.trim();
    const spoiler = containsSpoilers;
    const quote = replyTo
      ? { username: replyTo.username, text: replyTo.text.slice(0, 44) }
      : undefined;
    requireAuth("Reply to this conversation", () => {
      setNewReplies((current) => [
        ...current,
        {
          id: `local-${current.length + 1}`,
          username: "you",
          text,
          age: "now",
          spoiler,
          reactionCount: 0,
          quote,
        },
      ]);
      setReplyText("");
      setContainsSpoilers(false);
      setReplyTo(null);
    });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setReportMessage("Link copied");
    } catch {
      setReportMessage("Copy the link from the address bar");
    }
  };

  return (
    <PageShell className="pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:pb-[150px]">
      <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-[clamp(24px,4vw,64px)] max-md:grid-cols-1">
        <div className="min-w-0">
          <BackButton
            className="mono no-underline hover:text-offscript-text"
            fallbackHref="/conversations"
          >
            ← Conversations
          </BackButton>

          <article className="pb-[26px] pt-4">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
              <Avatar hue={person?.hue ?? 30} size="small" />
              <Link
                className="font-semibold no-underline"
                href={`/members/${conversation.username}`}
              >
                {person?.name ?? `@${conversation.username}`}
              </Link>
              <span className="mono">
                @{conversation.username} ·{" "}
                {formatDiscussionAge(conversation.minutesAgo)} ·{" "}
                {conversation.category}
              </span>
              <FollowButton username={conversation.username} />
              {conversation.spoiler && (
                <span className="border border-offscript-lime px-1.5 py-px font-mono text-[11px] text-offscript-lime">
                  SPOILERS
                </span>
              )}
            </div>

            <div className="mt-3">
              {conversation.spoiler ? (
                <SpoilerContent
                  description={`Spoiler for ${title?.name ?? "this conversation"}`}
                >
                  <DisplayText
                    as="h1"
                    className="max-w-[16ch] text-[clamp(34px,5.4vw,68px)]"
                  >
                    {conversation.headline}
                  </DisplayText>
                </SpoilerContent>
              ) : (
                <DisplayText
                  as="h1"
                  className="max-w-[16ch] text-[clamp(34px,5.4vw,68px)]"
                >
                  {conversation.headline}
                </DisplayText>
              )}
            </div>

            {title ? (
              <div className="mt-4 flex w-fit max-w-full items-center gap-[14px] border border-[#333] p-2.5">
                <span className="w-11 flex-none">
                  <Artwork title={title} variant={title.shape} />
                </span>
                <div>
                  <span className="mono block">About</span>
                  <b>{title.name}</b>
                </div>
                <Link
                  className="border-b border-offscript-muted text-sm no-underline"
                  href={
                    title.kind === "Series"
                      ? `/series/${slugify(title.name)}`
                      : `/film/${slugify(title.name)}`
                  }
                >
                  Open title
                </Link>
              </div>
            ) : (
              <p className="mono mt-4">
                General entertainment. No title attached.
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-5 text-sm text-offscript-muted">
              <button
                className={`hover:text-offscript-text ${
                  followingConversation ? "text-offscript-lime" : ""
                }`}
                type="button"
                onClick={() => toggleConversationFollow(conversation.id)}
              >
                {followingConversation
                  ? "Following conversation"
                  : "Follow conversation"}
              </button>
              <button type="button" onClick={copyLink}>
                Share
              </button>
              <button
                type="button"
                onClick={() => setReportMessage("Reported. Thank you.")}
              >
                Report
              </button>
            </div>
          </article>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#333] pt-[14px]">
            <DisplayText as="h2" className="text-[32px]">
              {conversation.replies + newReplies.length} replies
            </DisplayText>
            <div className="flex gap-2">
              {(["Relevant", "Newest"] as const).map((item) => (
                <button
                  aria-pressed={sort === item}
                  className={`rounded-[3px] border px-[13px] py-[6px] text-[13px] ${
                    sort === item
                      ? "border-offscript-text bg-offscript-text text-offscript-background"
                      : "border-[#333] text-offscript-muted"
                  }`}
                  key={item}
                  type="button"
                  onClick={() => setSort(item)}
                >
                  {item === "Relevant" ? "Most relevant" : "Newest"}
                </button>
              ))}
            </div>
          </div>
          <p className="mono mt-2">
            {sort === "Relevant"
              ? "Most relevant weighs recency and contribution, not just reactions."
              : "Newest first."}
          </p>

          <PreviewStateRegion
            region="replies"
            emptyActions={
              <button
                className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm"
                type="button"
                onClick={() =>
                  document.getElementById("reply-composer")?.focus()
                }
              >
                Write a reply
              </button>
            }
          >
            {replies.length ? (
              replies.map((reply) => {
                const replyPerson = communityPeople.find(
                  (candidate) => candidate.username === reply.username,
                );
                return (
                  <article
                    className="grid grid-cols-[44px_minmax(0,1fr)] gap-[14px] border-t border-[#333] py-[18px]"
                    id={`reply-${reply.id}`}
                    key={reply.id}
                  >
                    <Link
                      aria-label={`Open @${reply.username}`}
                      href={
                        reply.username === "you"
                          ? "/profile"
                          : `/members/${reply.username}`
                      }
                    >
                      <Avatar
                        hue={replyPerson?.hue ?? 30}
                        size="small"
                        className="size-[44px]"
                      />
                    </Link>
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <b>@{reply.username}</b>
                        <span className="mono">{reply.age}</span>
                        {reply.spoiler && (
                          <span className="border border-offscript-lime px-1.5 font-mono text-[11px] text-offscript-lime">
                            SPOILER
                          </span>
                        )}
                      </div>
                      {reply.quote && (
                        <button
                          className="my-1 block border-l-2 border-offscript-lime pl-2 text-left text-[13px] text-offscript-muted"
                          type="button"
                          onClick={() =>
                            document
                              .getElementById(`reply-${reply.quote?.text}`)
                              ?.scrollIntoView({ behavior: "smooth" })
                          }
                        >
                          Replying to @{reply.quote.username}: “{reply.quote.text}
                          …”
                        </button>
                      )}
                      {reply.spoiler ? (
                        <SpoilerContent
                          description={`Spoiler for ${title?.name ?? "this conversation"}`}
                        >
                          <p className="my-1">{reply.text}</p>
                        </SpoilerContent>
                      ) : (
                        <p className="my-1">{reply.text}</p>
                      )}
                      <div className="mt-1 flex gap-5 text-xs text-offscript-muted">
                        <span>♡ {reply.reactionCount}</span>
                        <button type="button" onClick={() => setReplyTo(reply)}>
                          Reply
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <EmptyState eyebrow="Replies" title="Quiet in here.">
                Be the first to reply. Use @ to bring someone in.
              </EmptyState>
            )}
          </PreviewStateRegion>

          <form
            className="group sticky bottom-0 mt-2 border-t border-[#333] bg-offscript-background py-[14px] max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-[46] max-md:m-0 max-md:px-4 max-md:py-[10px] max-md:pb-[calc(10px+env(safe-area-inset-bottom,0px))]"
            onSubmit={submitReply}
          >
            {replyTo && (
              <div className="mb-1.5 flex items-center gap-2 font-mono text-xs">
                Replying to @{replyTo.username}: “{replyTo.text.slice(0, 44)}…”
                <button
                  className="border-b border-offscript-muted"
                  type="button"
                  onClick={() => setReplyTo(null)}
                >
                  Remove
                </button>
              </div>
            )}
            <textarea
              id="reply-composer"
              aria-label="Reply"
              className="min-h-[72px] w-full resize-y border border-[#333] bg-offscript-surface p-3 text-inherit outline-none focus:border-offscript-lime max-md:h-11 max-md:min-h-11 max-md:resize-none max-md:group-focus-within:h-24 max-md:group-focus-within:min-h-24"
              placeholder="Reply. Type @ to mention someone in this conversation."
              value={replyText}
              onChange={(event) => setReplyText(event.target.value)}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 max-md:hidden max-md:group-focus-within:flex">
              <label className="flex items-center gap-1.5 text-[13px] text-offscript-muted">
                <input
                  checked={containsSpoilers}
                  type="checkbox"
                  onChange={(event) =>
                    setContainsSpoilers(event.target.checked)
                  }
                />
                This reply contains spoilers
              </label>
              <button
                className="rounded-[3px] bg-offscript-lime px-4 py-2 font-semibold text-offscript-background"
                type="submit"
              >
                Reply
              </button>
            </div>
          </form>
        </div>

        <aside className="sticky top-[calc(92px+80px)] self-start max-md:static">
          {title && (
            <div className="mb-7">
              <h4 className="mono mb-2 text-offscript-lime">About</h4>
              <Link
                aria-label={`Open ${title.name}`}
                className="block w-[120px]"
                href={
                  title.kind === "Series"
                    ? `/series/${slugify(title.name)}`
                    : `/film/${slugify(title.name)}`
                }
              >
                <Artwork title={title} variant={title.shape} />
              </Link>
              <b className="mt-2 block">{title.name}</b>
              <span className="mono">
                {title.year} · {title.kind}
              </span>
            </div>
          )}
          <div className="mb-7">
            <h4 className="mono mb-2 text-offscript-lime">
              Related conversations
            </h4>
            {related.map((item) => (
              <Link
                className="block border-t border-[#333] py-2.5 no-underline"
                href={`/conversations/${item.id}`}
                key={item.id}
              >
                <b className="block text-[15px] hover:text-offscript-lime">
                  {item.headline}
                </b>
                <span className="mono">
                  {titles.find(
                    (candidate) => slugify(candidate.name) === item.titleSlug,
                  )?.name ?? "General"}{" "}
                  · {item.replies} replies
                </span>
              </Link>
            ))}
          </div>
          <button
            aria-expanded={participantsOpen}
            className="flex w-full items-center justify-between border-t border-[#333] pt-3"
            type="button"
            onClick={() => setParticipantsOpen((open) => !open)}
          >
            <span className="mono text-offscript-lime">
              Participants · {participantUsernames.length}
            </span>
            <span className="mono">{participantsOpen ? "Hide" : "Show"}</span>
          </button>
          {participantsOpen && (
            <div className="mt-2">
              {participantUsernames.map((username) => {
                const participant = communityPeople.find(
                  (candidate) => candidate.username === username,
                );
                return (
                  <Link
                    className="flex items-center gap-2.5 py-2 no-underline"
                    href={`/members/${username}`}
                    key={username}
                  >
                    <Avatar hue={participant?.hue ?? 30} size="small" />
                    <div>
                      <b>@{username}</b>
                      <span className="mono block">
                        {username === conversation.username
                          ? "Started this"
                          : "Replied"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </aside>
      </div>

      {reportMessage && (
        <div
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-[100] -translate-x-1/2 rounded-[3px] bg-offscript-lime px-4 py-2 text-sm font-medium text-offscript-background"
        >
          {reportMessage}
        </div>
      )}

    </PageShell>
  );
}
