"use client";

import { useState } from "react";
import { ConversationFeed } from "@/components/community/ConversationFeed";
import { DisplayText } from "@/components/shared/DisplayText";

export default function ConversationsPage() {
  const [tab, setTab] = useState<
    "For You" | "Following" | "Trending" | "Recent"
  >("For You");
  const [category, setCategory] = useState<
    "All" | "Movies" | "TV Shows" | "Seasons" | "Episodes" | "People" | "General"
  >("All");
  const [sort, setSort] = useState<"recommended" | "recent" | "discussed">(
    "recommended",
  );

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4 max-md:pt-[100px]">
      <div className="mb-8 flex flex-wrap gap-[clamp(16px,3vw,36px)]" role="tablist" aria-label="Conversation feeds">
        {(["For You", "Following", "Trending", "Recent"] as const).map((item) => (
          <button
            className={`font-display text-[clamp(32px,6vw,76px)] font-black uppercase leading-none [font-stretch:62%] ${tab === item ? "text-offscript-text" : "text-[#555]"}`}
            type="button"
            role="tab"
            aria-selected={tab === item}
            key={item}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <DisplayText as="h1" className="mb-2 text-[clamp(44px,8vw,112px)]">
        Conversations
      </DisplayText>
      <p className="mono mb-6">No review required. Find a conversation worth having.</p>
      <div
        className="mb-6 flex flex-wrap gap-2 border-y border-[#333] py-4"
        role="group"
        aria-label="Filter conversations"
      >
        {(["All", "Movies", "TV Shows", "Seasons", "Episodes", "People", "General"] as const).map((item) => (
          <button
            aria-pressed={category === item}
            className={`mono border px-3 py-1.5 ${
              category === item
                ? "border-offscript-lime text-offscript-lime"
                : "border-[#444] text-offscript-muted"
            }`}
            key={item}
            onClick={() => setCategory(item)}
            type="button"
          >
            {item}
          </button>
        ))}
        <label className="mono ml-auto flex items-center gap-2 max-md:ml-0">
          Sort
          <select
            className="border-b border-[#555] bg-transparent py-1 text-offscript-text"
            onChange={(event) =>
              setSort(event.target.value as "recommended" | "recent" | "discussed")
            }
            value={sort}
          >
            <option className="bg-[#171717]" value="recommended">Recommended</option>
            <option className="bg-[#171717]" value="recent">Recent</option>
            <option className="bg-[#171717]" value="discussed">Most discussed</option>
          </select>
        </label>
      </div>
      <ConversationFeed
        initialTab={tab}
        category={category}
        sort={sort}
        pageSize={null}
        detailLinks
        showCount
      />
    </main>
  );
}
