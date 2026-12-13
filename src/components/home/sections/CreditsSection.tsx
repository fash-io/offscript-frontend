"use client";

import { genres } from "@/lib/data/genres";
import { DisplayText } from "@/components/shared/DisplayText";

export function CreditsSection({
  onMessage,
}: {
  onMessage: (message: string) => void;
}) {
  return (
    <section
      className="relative overflow-x-clip bg-offscript-surface px-[clamp(16px,5vw,72px)] pt-[clamp(80px,12vw,160px)]"
      id="credits"
    >
      <p className="mono mb-3">Credits</p>
      <DisplayText as="h2" className="text-[clamp(44px,8vw,112px)]">
        Keep the film rolling.
      </DisplayText>
      <ul className="ml-auto mt-12 max-w-[1100px] list-none p-0">
        {genres.map((genre, index) => (
          <li key={genre}>
            <button
              className="group flex w-full items-baseline gap-4 py-1.5 text-left"
              onClick={() =>
                onMessage(
                  `${genre}: ${index + 3} titles in the prototype catalogue`,
                )
              }
            >
              <span className="font-display text-[clamp(36px,7vw,92px)] font-black uppercase leading-none [font-stretch:62%] group-hover:text-offscript-lime">
                {genre}
              </span>
              <i className="flex-1 border-b-2 border-dotted border-[#555] max-md:opacity-0" />
              <em className="font-mono text-xs not-italic text-offscript-muted">
                {index + 3} titles
              </em>
            </button>
          </li>
        ))}
      </ul>
      <DisplayText
        as="p"
        className="mx-[-1vw] translate-y-10 max-md:translate-y-3 mt-10 whitespace-nowrap text-[25vw] -z-10"
        aria-hidden="true"
      >
        OFFSCRIPT<span className="text-offscript-lime">.</span>
      </DisplayText>
    </section>
  );
}
