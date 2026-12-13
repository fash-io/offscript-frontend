"use client";

import Link from "next/link";
import { routes } from "@/lib/constants/routes";
import { prototypeAlerts } from "@/lib/data/alerts";

type SiteNavigationProps = {
  loggedIn: boolean;
  menuOpen: boolean;
  scrolled: boolean;
  onMenuToggle: () => void;
  onSearch: () => void;
  onSignIn: () => void;
  onJoin: () => void;
};

export function SiteNavigation({
  loggedIn,
  menuOpen,
  scrolled,
  onMenuToggle,
  onSearch,
  onSignIn,
  onJoin,
}: SiteNavigationProps) {
  const navItemClass =
    "border-b-2 border-transparent py-1 text-sm text-offscript-muted transition-colors hover:text-offscript-text";
  const menuItemClass =
    "block w-max max-w-full text-left font-display text-[clamp(44px,9.5vw,128px)] font-black uppercase leading-[.92] [font-stretch:62%] transition-[color,padding] duration-300 hover:pl-[.25em] hover:text-offscript-lime focus-visible:pl-[.25em] focus-visible:text-offscript-lime";

  return (
    <>
      <nav
        className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[clamp(16px,3vw,40px)] -b-4 pt-[calc(16px+env(safe-area-inset-top,0px))] transition-[background,backdrop-filter] duration-300 ${scrolled ? "bg-[rgba(23,23,23)] backdrop-blur-[14px]" : ""}`}
        aria-label="Main navigation"
      >
        <a
          className="font-display text-xl font-black uppercase leading-none tracking-[.02em] text-inherit no-underline [font-stretch:80%] translate-y-2"
          href="#top"
        >
          OFFSCRIPT<span className="text-offscript-lime">.</span>
        </a>
        {loggedIn ? (
          <>
            <div className="flex items-center gap-[clamp(12px,1.8vw,24px)] text-sm max-md:hidden">
              <Link className={navItemClass} href={routes.appHome}>Home</Link>
              <Link className={navItemClass} href={routes.discovery}>Explore</Link>
              <Link className={navItemClass} href={routes.conversations}>Conversations</Link>
              <Link className={navItemClass} href={routes.people}>People</Link>
              <Link className={navItemClass} href={routes.library}>Library</Link>
              <button className={navItemClass} onClick={onSearch} type="button">Search</button>
              <Link className={navItemClass} href={routes.notifications}>
                Alerts ({prototypeAlerts.length})
              </Link>
              <Link className={navItemClass} href={routes.profile}>Profile</Link>
            </div>
            <button
              className="relative z-[61] hidden border-b-2 border-offscript-lime py-1.5 font-mono text-[13px] font-medium uppercase tracking-[.1em] max-md:block"
              onClick={onMenuToggle}
              aria-expanded={menuOpen}
              aria-controls="mn"
              type="button"
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </>
        ) : (
          <button
            className="relative z-[61] border-b-2 border-offscript-lime py-1.5 font-mono text-[13px] font-medium uppercase tracking-[.1em]"
            onClick={onMenuToggle}
            aria-expanded={menuOpen}
            aria-controls="mn"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        )}
      </nav>

      <div
        id="mn"
        data-open={menuOpen}
        className="menu-panel fixed inset-0 z-40 flex flex-col justify-center overflow-auto bg-offscript-background px-[clamp(16px,5vw,72px)] pb-12 pt-24"
        aria-hidden={!menuOpen}
      >
        <nav className="flex flex-col" aria-label="Site menu">
          <Link className={`${menuItemClass} no-underline`} href={routes.home}>
            Home
          </Link>
          <Link className={`${menuItemClass} no-underline`} href={routes.discovery}>
            Explore
          </Link>
          <Link className={`${menuItemClass} no-underline`} href={routes.conversations}>
            Conversations
          </Link>
          <Link className={`${menuItemClass} no-underline`} href={routes.people}>
            People
          </Link>
          {loggedIn && (
            <>
              <Link className={`${menuItemClass} no-underline`} href={routes.library}>
                Library
              </Link>
              <Link className={`${menuItemClass} no-underline`} href={routes.notifications}>
                Alerts ({prototypeAlerts.length})
              </Link>
              <Link className={`${menuItemClass} no-underline`} href={routes.profile}>
                Profile
              </Link>
            </>
          )}
          <button className={menuItemClass} onClick={onSearch} type="button">
            Search
          </button>
          {!loggedIn && (
            <>
              <button className={menuItemClass} onClick={onSignIn} type="button">
                Sign in
              </button>
              <button
                className={`${menuItemClass} text-offscript-lime`}
                onClick={onJoin}
                type="button"
              >
                Join OFFSCRIPT
              </button>
            </>
          )}
        </nav>
        <p className="mono mt-7">Forget the algorithm. Go off script.</p>
      </div>
    </>
  );
}
