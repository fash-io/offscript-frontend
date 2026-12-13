"use client";

import { CanvasPoster } from "@/components/media/CanvasPoster";
import { CanvasCopy } from "@/components/home/CanvasCopy";
import { CanvasStage } from "@/components/home/CanvasStage";

export function HeroSection() {
  return (
    <section className="relative overflow-x-clip">
      <CanvasStage height="max(100svh,780px)" hero>
        <CanvasPoster index={2} x={63} y={8} w={23} m={6} />
        <CanvasCopy x={7} y={27} revealAt=".3">
          <h1 className="m-0 font-display text-[length:13vw] font-black uppercase leading-[.82] tracking-[-.01em] text-offscript-text [font-stretch:62%] [text-shadow:0_2px_30px_rgba(10,10,10,.75),0_0_3px_rgba(10,10,10,.45)] max-md:text-[19vw]">
            What are you
          </h1>
        </CanvasCopy>
        <CanvasPoster index={7} x={47} y={25} w={19} m={4} />
        <CanvasPoster index={15} x={86} y={42} w={15} m={2} />
        <CanvasCopy x={14} y={48} revealAt=".45">
          <h1 className="m-0 font-display text-[length:13vw] font-black uppercase leading-[.82] tracking-[-.01em] text-offscript-text [font-stretch:62%] [text-shadow:0_2px_30px_rgba(10,10,10,.75),0_0_3px_rgba(10,10,10,.45)] max-md:text-[19vw]">
            watching?
          </h1>
        </CanvasCopy>
        <CanvasPoster index={3} x={4} y={15} w={11} />
        <CanvasPoster index={9} x={-2} y={60} w={13} />
        <CanvasPoster index={5} x={17} y={68} w={16} m={4} />
        <CanvasCopy x={3} y={88}>
          <p className="m-0 max-w-[26ch] text-[13px] text-offscript-muted">
            Every story leaves something behind.
          </p>
        </CanvasCopy>
        <CanvasPoster index={12} x={52} y={80} w={11} />
        <CanvasPoster index={0} x={70} y={63} w={9} />
        <CanvasCopy x={66} y={37} rotation="-4deg">
          <p className="m-0 max-w-[26ch] text-[13px] text-offscript-muted">
            <span className="text-offscript-muted line-through decoration-offscript-lime decoration-2">
              Forget the algorithm.
            </span>
            <br />
            <b className="font-semibold text-offscript-lime">Go off script.</b>
          </p>
        </CanvasCopy>
        <CanvasCopy x={72} y={93}>
          <p className="mono">Films. Series. People. Conversations.</p>
        </CanvasCopy>
      </CanvasStage>
    </section>
  );
}
