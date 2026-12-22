import { Artwork } from "@/components/media/Artwork";
import { titles } from "@/lib/data/titles";

const weeklyFrame = titles.find((title) => title.name === "Nosferatu");

export function AuthEditorialFrame() {
  return (
    <aside
      className="app-auth-still relative h-[36vh] min-h-[260px] overflow-hidden bg-[#050807] lg:min-h-screen"
      aria-label="OFFSCRIPT weekly editorial frame"
    >
      {weeklyFrame && (
        <Artwork
          title={weeklyFrame}
          background
          preferStill
        />
      )}
      <div className="app-auth-gradient absolute inset-0" />
      <div className="app-auth-caption absolute bottom-[10%] left-[clamp(24px,4vw,56px)] right-[clamp(24px,4vw,56px)] z-[3] grid max-w-[540px] gap-2 text-offscript-text lg:bottom-[13%]">
        <p className="mono text-[#cfc8b8]">OFFSCRIPT / WEEKLY FRAME</p>
        <h2 className="m-0 max-w-[12ch] font-display text-[44px] font-black uppercase leading-[.86] [font-stretch:62%] lg:text-[clamp(52px,7vw,108px)]">
          Nosferatu
        </h2>
        <p className="mono text-[#cfc8b8]">1922 · F. W. Murnau</p>
        <p className="m-0 text-[15px] leading-snug text-offscript-text">
          Dread arrives before the vampire does.
        </p>
      </div>
    </aside>
  );
}
