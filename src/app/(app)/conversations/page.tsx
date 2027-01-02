"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DisplayText } from "@/components/shared/DisplayText";
import { EmptyState } from "@/components/app/EmptyState";
import { PageShell } from "@/components/app/PageShell";
import { SocialPost } from "@/components/app/SocialPost";
import { TabList } from "@/components/shared/TabList";
import { PreviewStateRegion } from "@/components/layout/PreviewStateBoundary";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { usePublishing } from "@/components/publish/Publishing";
import { MyPosts } from "@/components/publish/MyPosts";
import { allConversations } from "@/lib/data/conversation-directory";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

type ConversationTab = "For You" | "Trending" | "Following" | "Recent";
type ConversationFilter =
  | "All"
  | "Movies"
  | "TV"
  | "Actors"
  | "Industry People"
  | "General";

export default function ConversationsPage() {
  const [tab, setTab] = useState<ConversationTab>("For You");
  const [filter, setFilter] = useState<ConversationFilter>("All");
  const { requireAuth } = usePrototypeState();
  const { open } = usePublishing();

  const conversations = useMemo(() => {
    const visible = allConversations.filter((conversation) => {
      const title = titles.find(
        (candidate) => slugify(candidate.name) === conversation.titleSlug,
      );
      if (filter === "All") return true;
      if (filter === "Movies") return title?.kind === "Film";
      if (filter === "TV") return title?.kind === "Series";
      if (filter === "Actors") return conversation.category === "people";
      if (filter === "Industry People")
        return conversation.category === "general";
      return conversation.category === "general";
    });
    if (tab === "Trending") {
      return [...visible].sort((left, right) => right.replies - left.replies);
    }
    if (tab === "Following") {
      return visible.filter((conversation) =>
        ["maro.k", "tola_3am", "sade.s"].includes(conversation.username),
      );
    }
    if (tab === "Recent") {
      return [...visible].sort(
        (left, right) => left.minutesAgo - right.minutesAgo,
      );
    }
    return visible;
  }, [filter, tab]);

  const startConversation = () => {
    requireAuth("start a conversation", () => open({ kind: "conversation" }));
  };

  return (
    <PageShell className="pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <DisplayText
          as="h1"
          className="text-[clamp(56px,11vw,140px)] max-md:text-[13vw]"
        >
          Conversations<span className="text-offscript-lime">.</span>
        </DisplayText>
        <button
          className="mb-2 min-h-11 text-sm font-medium underline decoration-offscript-lime decoration-2 underline-offset-[6px]"
          type="button"
          onClick={startConversation}
        >
          Start a conversation
        </button>
      </div>

      <TabList
        className="mb-3 gap-[clamp(18px,3.4vw,40px)] overflow-x-auto border-b border-[#3a3a3a] [scrollbar-width:none] max-md:-mx-4 max-md:px-4 [&::-webkit-scrollbar]:hidden"
        items={["For You", "Trending", "Following", "Recent"] as const}
        label="Conversation feeds"
        value={tab}
        onChange={setTab}
      />

      <div
        className="mb-[22px] flex gap-1.5 overflow-x-auto [scrollbar-width:none] max-md:-mx-4 max-md:px-4 [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label="Conversation topics"
      >
        {(
          [
            "All",
            "Movies",
            "TV",
            "Actors",
            "Industry People",
            "General",
          ] as const
        ).map((item) => (
          <button
            aria-pressed={filter === item}
            className={`min-h-9 shrink-0 rounded-full px-3.5 font-sans text-[13px] ${
              filter === item
                ? "bg-offscript-text font-semibold text-offscript-background"
                : "bg-offscript-surface text-offscript-muted"
            }`}
            key={item}
            type="button"
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {filter === "All" && (tab === "For You" || tab === "Recent") && (
        <MyPosts only="conversation" />
      )}

      {tab === "Trending" && (
        <p className="mono mb-2">
          Ranked by recent momentum and participation, not total engagement.
          Sample figures.
        </p>
      )}

      <PreviewStateRegion
        region="conversations"
        emptyActions={
          <>
            <button
              className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm"
              type="button"
              onClick={() => setFilter("All")}
            >
              Clear filter
            </button>
          </>
        }
      >
        {conversations.length ? (
          conversations.map((conversation, index) => (
            <div key={conversation.id}>
              <SocialPost
                conversation={conversation}
                title={titles.find(
                  (title) => slugify(title.name) === conversation.titleSlug,
                )}
                momentum={
                  tab === "Trending"
                    ? Math.max(40, Math.round(conversation.replies / 2))
                    : undefined
                }
              />
              {(tab === "For You" || tab === "Recent") && index === 2 && (
                <section className="my-[18px] border-y border-[#333] py-[26px]">
                  <p className="mono mb-2 text-offscript-lime">Worth a read</p>
                  <blockquote className="my-2 max-w-[30ch] text-[clamp(22px,3vw,34px)] font-medium italic leading-[1.25]">
                    “The last ten minutes change what the first hour meant.”
                  </blockquote>
                  <Link
                    className="mono no-underline"
                    href="/conversations/kid-ending"
                  >
                    @dami in a conversation about silence in film →
                  </Link>
                </section>
              )}
            </div>
          ))
        ) : (
          <EmptyState
            eyebrow="Conversations"
            title="No conversations match this."
            actions={
              <button
                className="rounded-[3px] border border-offscript-text px-4 py-2 text-sm"
                type="button"
                onClick={() => setFilter("All")}
              >
                Clear filter
              </button>
            }
          >
            Try another topic, or start the one you wish existed.
          </EmptyState>
        )}
      </PreviewStateRegion>
    </PageShell>
  );
}
