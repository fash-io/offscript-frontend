"use client";

import { DisplayText } from "@/components/shared/DisplayText";
import { AccentButton } from "@/components/shared/AccentButton";

export function ClosingSection({ onJoin }: { onJoin: () => void }) {
  return (
    <section className="relative overflow-x-clip pt-[clamp(80px,12vw,160px)] pb-[clamp(60px,8vw,120px)]">
      <div className="@container px-[clamp(16px,5vw,72px)]">
        <DisplayText
          as="p"
          className="whitespace-nowrap text-[clamp(20px,8.7cqw,104px)]"
        >
          You’ve watched the story.
        </DisplayText>
      </div>

      <div className="@container px-[clamp(16px,4vw,56px)]">
        <DisplayText
          as="p"
          className="mr-[-6vw] whitespace-nowrap text-[21cqw] max-md:text-[32.5cqw]"
        >
          Now be
          <span className="text-offscript-lime block max-md:text-[24.4cqw]">
            part of it.
          </span>
        </DisplayText>
        <p className="pt-10">
          <AccentButton size="large" onClick={onJoin}>
            Join OFFSCRIPT
          </AccentButton>
        </p>
      </div>
    </section>
  );
}
