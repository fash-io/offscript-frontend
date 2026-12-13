"use client";

import { CanvasPoster } from "@/components/media/CanvasPoster";
import { CanvasCopy } from "@/components/home/CanvasCopy";
import { CanvasStage } from "@/components/home/CanvasStage";

const radarPositions = [
  [22, 6, 10, 3],
  [40, 12, 17, 3],
  [66, 5, 9, 3],
  [80, 24, 10, 3],
  [28, 40, 16, 4],
  [54, 48, 11, 3],
];

export function RadarSection() {
  return (
    <section className="relative overflow-x-clip mt-5" id="radar">
      <p className="mono px-[clamp(16px,5vw,72px)]">
        Past the obvious. A little further in.
      </p>
      <CanvasStage height="150vh">
        <CanvasCopy x={3} y={3} revealAt=".15">
          <h2
            className="m-0 h-[120vh] font-display text-[length:var(--font-size)] font-black uppercase leading-[.82] tracking-[-.01em] [font-stretch:62%] [writing-mode:vertical-rl] max-md:h-auto max-md:text-[19vw] max-md:[writing-mode:horizontal-tb]"
            style={{ "--font-size": "7.5vw" } as React.CSSProperties}
          >
            Not everything good gets the attention.
          </h2>
        </CanvasCopy>
        {[18, 19, 20, 21, 22, 23].map((index, key) => {
          const [x, y, w, m] = radarPositions[key];
          return (
            <CanvasPoster
              key={index}
              index={index}
              x={x}
              y={y}
              w={w}
              m={m}
              mutedArt
            />
          );
        })}
        <CanvasCopy x={20} y={66} rotation="-3deg" revealAt=".3">
          <h2
            className="m-0 font-display text-[length:var(--font-size)] font-black uppercase leading-[.82] tracking-[-.01em] text-offscript-text [font-stretch:62%] [text-shadow:0_2px_30px_rgba(10,10,10,.75),0_0_3px_rgba(10,10,10,.45)] max-md:text-[19vw]"
            style={{ "--font-size": "7vw" } as React.CSSProperties}
          >
            Your next obsession
            <br />
            might be hiding here.
          </h2>
        </CanvasCopy>
        <CanvasCopy x={70} y={60} mobileHidden>
          <p className="mono">hover to bring them into focus</p>
        </CanvasCopy>
      </CanvasStage>
    </section>
  );
}
