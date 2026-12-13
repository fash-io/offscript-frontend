import Link from "next/link";
import { routes } from "@/lib/constants/routes";

const links = [
  { href: routes.discovery, label: "Explore" },
  { href: routes.profile, label: "Profile" },
];

export function CommunityNavigation({ active }: { active: string }) {
  return (
    <>
      <nav
        className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-[rgba(23,23,23,0.82)] px-[clamp(16px,3vw,40px)] py-[calc(16px+env(safe-area-inset-top,0px))] backdrop-blur-[14px]"
        aria-label="Community navigation"
      >
        <Link
          className="font-display text-xl font-black uppercase leading-none tracking-[.02em] text-inherit no-underline [font-stretch:80%]"
          href={routes.home}
        >
          OFFSCRIPT<i className="text-offscript-lime">.</i>
        </Link>
        <div className="flex items-center gap-[26px] max-md:gap-0">
          <div className="flex items-center gap-6 max-md:hidden">
            {links.map((link) => (
              <Link
                className={`border-b-2 py-1 text-sm no-underline transition-colors ${active === link.href ? "border-offscript-lime text-offscript-text" : "border-transparent text-offscript-muted hover:border-offscript-lime hover:text-offscript-text"}`}
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <span className="mono max-md:hidden">Prototype preview</span>
        </div>
      </nav>
      <div
        className="fixed inset-x-0 bottom-0 z-50 hidden justify-around gap-1 bg-[rgba(23,23,23,0.94)] px-1 pb-[calc(8px+env(safe-area-inset-bottom,0px))] pt-2 backdrop-blur-xl max-md:flex"
        aria-label="Community navigation"
      >
        {links.map((link) => (
          <Link
            className={`border-t-2 px-1.5 py-2 font-mono text-[11px] no-underline ${active === link.href ? "border-offscript-lime text-offscript-lime" : "border-transparent text-offscript-muted"}`}
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </>
  );
}
