export function AuthEditorialFrame() {
  return (
    <aside
      className="relative hidden min-h-screen overflow-hidden bg-[#222] lg:block"
      aria-label="OFFSCRIPT weekly editorial frame"
    >
      <div className="absolute inset-0 bg-[linear-gradient(145deg,#2a2a28_0%,#171717_58%,#080808_100%)]" />
      <div className="absolute left-[16%] top-[11%] h-[58%] w-[68%] rotate-[-4deg] rounded-[2px] border border-[#555] bg-[radial-gradient(ellipse_at_62%_42%,rgba(216,255,62,.14),transparent_18%),linear-gradient(120deg,#1c1c1c_0%,#343431_48%,#101010_49%,#20201e_100%)] shadow-[0_30px_80px_rgba(0,0,0,.55)]" />
      <div className="absolute left-[31%] top-[23%] h-[34%] w-[22%] rotate-[-4deg] border-x border-[#777] bg-[linear-gradient(90deg,transparent_0%,rgba(244,240,232,.12)_48%,transparent_49%)] opacity-70" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,10,10,.96)_0%,rgba(10,10,10,.18)_48%,rgba(10,10,10,.08)_100%),linear-gradient(to_right,rgba(10,10,10,.22),transparent_55%)]" />
      <div className="absolute bottom-0 left-0 right-0 p-[clamp(32px,4vw,64px)]">
        <p className="mono mb-5 text-offscript-text">OFFSCRIPT / WEEKLY FRAME</p>
        <h2 className="m-0 max-w-[12ch] font-display text-[clamp(48px,6vw,88px)] font-black uppercase leading-[.82] [font-stretch:62%]">
          Nosferatu
        </h2>
        <p className="mono mt-4 text-offscript-text">1922 · F. W. Murnau</p>
        <p className="mt-4 max-w-[32ch] text-lg leading-snug text-offscript-text">
          Dread arrives before the vampire does.
        </p>
        <p className="mono mt-6 text-[#777]">EDITORIAL IMAGE PLACEHOLDER</p>
      </div>
    </aside>
  );
}
