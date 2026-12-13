"use client";

type SiteFooterProps = {
  onMessage: (message: string) => void;
};

const links: [string, string][] = [
  ["About", "OFFSCRIPT is where entertainment becomes culture."],
  ["Contact", "Prototype contact page"],
  ["Privacy", "Prototype privacy notice"],
  ["Terms", "Prototype terms"],
];

export function SiteFooter({ onMessage }: SiteFooterProps) {
  return (
    <footer className="bg-inherit relative flex flex-wrap items-center z-10 justify-between gap-x-9 gap-y-5 border-t border-[#333] px-[clamp(16px,4vw,56px)] py-10 text-sm text-offscript-muted max-md:items-start">
      <span className="mono">
        Films are public domain. Artwork loads from Wikimedia Commons. People
        and conversations are fictional.
      </span>
      <nav className="flex flex-wrap gap-[22px]" aria-label="About OFFSCRIPT">
        {links.map(([label, message]) => (
          <button
            className="hover:text-offscript-text mono"
            key={label}
            onClick={() => onMessage(message)}
          >
            {label}
          </button>
        ))}
      </nav>
      <nav className="flex flex-wrap gap-[22px] mono" aria-label="Social links">
        <button className="hover:text-offscript-text">Instagram</button>
        <button className="hover:text-offscript-text">X</button>
        <button className="hover:text-offscript-text">TikTok</button>
      </nav>
    </footer>
  );
}
