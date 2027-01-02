"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Artwork } from "@/components/media/Artwork";
import { Avatar } from "@/components/shared/Avatar";
import { DisplayText } from "@/components/shared/DisplayText";
import {
  usePublishing,
  type SampleReply,
} from "@/components/publish/Publishing";
import { titleRef } from "@/lib/data/subjects";
import { Replies } from "@/components/publish/Replies";
import { PageShell } from "@/components/app/PageShell";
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

// `parent` and `replyTo` point at positions in this list.
const sampleReplies: SampleReply[] = [
  {
    username: "tola_3am",
    body: "Same. I needed ten minutes of silence before I could talk about it.",
    minutes: 60,
    reactions: 42,
  },
  {
    username: "sade.s",
    body: "@maro.k the ending hit me later, on the bus.",
    minutes: 55,
    reactions: 31,
  },
  {
    username: "dami.d",
    body: "The last ten minutes change what the first hour meant.",
    minutes: 40,
    reactions: 57,
    spoiler: true,
  },
  {
    username: "yinka.reels",
    body: "Hard disagree, but I respect the take.",
    minutes: 22,
    reactions: 12,
  },
  {
    username: "maro.k",
    body: "Ten minutes is quick. I was still there when the lights came up.",
    minutes: 52,
    reactions: 18,
    parent: 0,
    replyTo: 0,
  },
  {
    username: "dami.d",
    body: "Silence is the right response to that one.",
    minutes: 44,
    reactions: 9,
    parent: 0,
    replyTo: 0,
  },
  {
    username: "ife_watches",
    body: "Did the room stay quiet when you saw it? Ours did.",
    minutes: 31,
    reactions: 6,
    parent: 0,
    replyTo: 4,
  },
  {
    username: "sade.s",
    body: "Completely. Nobody reached for their coat.",
    minutes: 18,
    reactions: 11,
    parent: 0,
    replyTo: 6,
  },
  {
    username: "maro.k",
    body: "Go on then. Which ending beats it for you?",
    minutes: 15,
    reactions: 8,
    parent: 3,
    replyTo: 3,
  },
  {
    username: "yinka.reels",
    body: "Give me a rewatch first. I might be talking myself round.",
    minutes: 9,
    reactions: 5,
    parent: 3,
    replyTo: 8,
  },
];

export function ConversationDetailClient({
  conversation,
  title,
}: {
  conversation: SocialConversation;
  title?: Title;
}) {
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const { followedConversations, toggleConversationFollow } =
    usePrototypeState();

  const person = communityPeople.find(
    (candidate) => candidate.username === conversation.username,
  );
  const { replies } = usePublishing();
  const participantUsernames = useMemo(() => {
    return Array.from(
      new Set([
        conversation.username,
        ...sampleReplies.map((reply) => reply.username),
        ...(replies.some((reply) => reply.post === conversation.id)
          ? ["you"]
          : []),
      ]),
    );
  }, [conversation.id, conversation.username, replies]);
  const related = allConversations
    .filter(
      (item) =>
        item.id !== conversation.id &&
        (item.titleSlug === conversation.titleSlug ||
          item.category === conversation.category),
    )
    .slice(0, 3);
  const followingConversation = followedConversations.has(conversation.id);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setReportMessage("Link copied");
    } catch {
      setReportMessage("Copy the link from the address bar");
    }
  };

  return (
    <PageShell className="pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-[900px]:pb-10">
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
                    className="max-w-[16ch] text-[clamp(34px,5.4vw,68px)] max-md:text-[28px] max-md:leading-[.9]"
                  >
                    {conversation.headline}
                  </DisplayText>
                </SpoilerContent>
              ) : (
                <DisplayText
                  as="h1"
                  className="max-w-[16ch] text-[clamp(34px,5.4vw,68px)] max-md:text-[28px] max-md:leading-[.9]"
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

          <DisplayText as="h2" className="text-[32px]">
            Replies
          </DisplayText>
          <PreviewStateRegion region="replies">
            <Replies
              key={conversation.id}
              post={{
                key: conversation.id,
                primary: conversation.titleSlug
                  ? titleRef(conversation.titleSlug)
                  : undefined,
                sampleThread: sampleReplies,
              }}
            />
          </PreviewStateRegion>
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
          className="fixed bottom-[calc(var(--reply-bar,64px)+16px)] left-1/2 z-[100] -translate-x-1/2 rounded-[3px] bg-offscript-lime px-4 py-2 text-sm font-medium text-offscript-background"
        >
          {reportMessage}
        </div>
      )}
    </PageShell>
  );
}
