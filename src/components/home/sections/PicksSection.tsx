"use client";

import { CanvasPoster } from "@/components/media/CanvasPoster";
import { CanvasCopy } from "@/components/home/CanvasCopy";
import { CanvasStage } from "@/components/home/CanvasStage";

/** Guest Home uses the defaults; member Discover passes its own selection. */
export function PicksSection({
  onMessage,
  lead = 0,
  supporting = [3, 7, 2, 15],
  note = "Selected for the curious. Not ranked. Not popular. Just good.",
  footer,
  linked = false,
}: {
  onMessage?: (message: string) => void;
  lead?: number;
  supporting?: number[];
  note?: string;
  footer?: React.ReactNode;
  linked?: boolean;
}) {
  return (
    <section id="picks" className="relative overflow-x-clip">
      <CanvasStage height="165vh">
        <CanvasCopy x={46} y={4} revealAt=".2">
          <h2
            className="m-0 font-display text-[length:var(--font-size)] font-black uppercase leading-[.82] tracking-[-.01em] [font-stretch:62%] max-md:text-[19vw]"
            style={{ "--font-size": "8vw" } as React.CSSProperties}
          >
            <span>We think</span>
            <br />
            you should
            <br />
            <span className="text-offscript-lime">watch these.</span>
          </h2>
        </CanvasCopy>
        <CanvasCopy x={8} y={3}>
          <p className="mono text-offscript-lime">Pick of the week</p>
        </CanvasCopy>
        <CanvasPoster
          linked={linked}
          index={lead}
          x={8}
          y={6}
          w={34}
          m={6}
          caption
        />
        <CanvasPoster
          linked={linked}
          index={supporting[0]}
          x={58}
          y={30}
          w={16}
          m={3}
          caption
        />
        <CanvasPoster
          linked={linked}
          index={supporting[1]}
          x={46}
          y={58}
          w={13}
          m={3}
          caption
        />
        <CanvasPoster
          linked={linked}
          index={supporting[2]}
          x={68}
          y={60}
          w={22}
          m={6}
          caption
        />
        <CanvasPoster
          linked={linked}
          index={supporting[3]}
          x={86}
          y={8}
          w={11}
          m={2}
        />
        <CanvasCopy x={44} y={40}>
          <p className="mono max-w-[24ch]">{note}</p>
        </CanvasCopy>
        {!footer && onMessage && (
          <CanvasCopy x={84} y={92} interactive>
            <button
              className="border-b-2 border-offscript-lime pb-[3px] font-semibold text-[15px] transition-colors hover:text-offscript-lime"
              onClick={() => onMessage("Picks archive goes here")}
            >
              Explore All
            </button>
          </CanvasCopy>
        )}
      </CanvasStage>
      {footer}
    </section>
  );
}
