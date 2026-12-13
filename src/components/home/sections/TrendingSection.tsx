"use client";

import { CanvasPoster } from "@/components/media/CanvasPoster";
import { CanvasCopy } from "@/components/home/CanvasCopy";
import { CanvasStage } from "@/components/home/CanvasStage";

const trendingPositions = [
  [62, 3, 13, 3],
  [40, 14, 12, 3],
  [77, 13, 19, 6],
  [22, 32, 12, 3],
  [56, 37, 14, 3],
  [82, 42, 12, 2],
  [3, 52, 21, 4],
  [32, 58, 24, 6],
  [70, 67, 12, 3],
  [86, 70, 11, 3],
  [70, 44, 12, 3],
  [4, 30, 10, 3],
  [86, 70, 11, 3],
];
const trendingTitles = [1, 4, 8, 10, 11, 13, 14, 16, 17, 50, 24, 25, 26];

export function TrendingSection({
  onMessage,
}: {
  onMessage: (message: string) => void;
}) {
  return (
    <section id="trending" className="relative overflow-x-clip">
      <CanvasStage height="215vh">
        <CanvasCopy x={5} y={2} revealAt=".2">
          <h2
            className="m-0 font-display text-[length:var(--font-size)] font-black uppercase leading-[.82] tracking-[-.01em] [font-stretch:62%] max-md:text-[19vw]"
            style={{ "--font-size": "10vw" } as React.CSSProperties}
          >
            Everyone’s
            <br />
            watching
            <br />
            something.
          </h2>
        </CanvasCopy>
        {trendingTitles.map((index, key) => {
          const [x, y, w, m] = trendingPositions[key];
          if (index === 50) return;
          return (
            <CanvasPoster key={index} index={index} x={x} y={y} w={w} m={m} />
          );
        })}
        <CanvasCopy x={53} y={33}>
          <p className="m-0 max-w-[26ch] text-[13px] text-offscript-muted">
            The titles everyone is talking about.
          </p>
        </CanvasCopy>

        <CanvasCopy x={50} y={80} revealAt=".2">
          <h2
            className="m-0 font-display text-[length:var(--font-size)] font-black uppercase leading-[.82] tracking-[-.01em] text-offscript-text [font-stretch:62%] [text-shadow:0_2px_30px_rgba(10,10,10,.75),0_0_3px_rgba(10,10,10,.45)] max-md:text-[19vw]"
            style={{ "--font-size": "9vw" } as React.CSSProperties}
          >
            What’s
            <br />
            taking
            <br />
            over?
          </h2>
        </CanvasCopy>
        <CanvasCopy x={70} y={41}>
          <p className="max-md:hidden mono text-offscript-lime">
            Now with television
          </p>
        </CanvasCopy>
        <CanvasCopy x={6} y={92} interactive>
          <button
            className="border-b-2 border-offscript-lime pb-[3px] font-semibold text-[15px] transition-colors hover:text-offscript-lime"
            onClick={() => onMessage("Trending page goes here")}
          >
            Explore Trending
          </button>
        </CanvasCopy>
      </CanvasStage>
    </section>
  );
}
