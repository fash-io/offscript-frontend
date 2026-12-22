"use client";

import Link from "next/link";
import { conversations } from "@/lib/data/conversations";
import { allConversations } from "@/lib/data/conversation-directory";
import { titles } from "@/lib/data/titles";
import { DisplayText } from "@/components/shared/DisplayText";
import { Artwork } from "@/components/media/Artwork";
import type { Title } from "@/lib/types/title";

export function ConversationSection({
  onJoin,
  onTitleSelect,
}: {
  onJoin: () => void;
  onTitleSelect: (title: Title) => void;
}) {
  const artworkVariants = ["p", "l", "s"] as const;
  const artworkWidths = [60, 112, 76] as const;

  return (
    <section
      className="relative overflow-x-clip bg-offscript-surface px-[clamp(16px,5vw,72px)] py-[clamp(80px,12vw,160px)]"
      id="talk"
    >
      <DisplayText as="h2" className="mb-10 text-[clamp(44px,8vw,112px)]">
        No review required.
      </DisplayText>
      <div className="grid max-w-[980px] gap-0">
        {conversations.map(
          ([headline, titleIndex, user, replies, ago], rowIndex) => {
            const variant = artworkVariants[rowIndex % artworkVariants.length];
            const isReversed = rowIndex % 2 === 1;
            const conversation = allConversations.find(
              (item) => item.headline === headline,
            );
            if (!conversation) {
              throw new Error(`Missing conversation route for "${headline}".`);
            }

            return (
              <div
                className={`flex items-start gap-5 border-t border-[#3a3a3a] py-[22px] ${
                  isReversed
                    ? "mr-[var(--offset)] flex-row-reverse text-right max-md:text-left"
                    : "ml-[var(--offset)]"
                } max-md:mx-0 max-md:flex-col`}
                key={headline}
                style={
                  {
                    "--offset": `${(rowIndex * 37) % 12}%`,
                  } as React.CSSProperties
                }
              >
                <button
                  aria-label={titles[titleIndex].name}
                  className="block flex-none text-left"
                  onClick={() => onTitleSelect(titles[titleIndex])}
                  style={{
                    width: artworkWidths[rowIndex % artworkWidths.length],
                  }}
                  type="button"
                >
                  <Artwork title={titles[titleIndex]} variant={variant} />
                </button>
                <Link
                  href={`/conversations/${conversation.id}`}
                  className={`grid max-w-[60ch] gap-2 ${
                    isReversed ? "text-right max-md:text-left" : "text-left"
                  } no-underline`}
                >
                  <q className="text-[clamp(20px,2.6vw,32px)] font-semibold leading-[1.15] tracking-[-.02em] [quotes:none] hover:text-offscript-lime">
                    {headline}
                  </q>
                  <span className="mono">
                    on{" "}
                    <span className="underline decoration-offscript-lime">
                      {titles[titleIndex].name}
                    </span>{" "}
                    · {user} · {replies} · {ago}
                  </span>
                </Link>
              </div>
            );
          },
        )}
      </div>
      <p className="mt-9">
        <button
          className="border-b-2 border-offscript-lime pb-[3px] text-[15px] font-semibold"
          onClick={onJoin}
        >
          Join the conversation
        </button>
      </p>
    </section>
  );
}
