"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { SearchOverlay } from "@/components/overlays/SearchOverlay";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { routes } from "@/lib/constants/routes";
import { titles } from "@/lib/data/titles";
import { prototypeAlerts } from "@/lib/data/alerts";
import { useQuickView } from "@/hooks/useQuickView";

const menuItemClass =
  "block w-max max-w-full text-left font-display text-[clamp(44px,9.5vw,128px)] font-black uppercase leading-[.92] [font-stretch:62%] transition-[color,padding] duration-300 hover:pl-[.25em] hover:text-offscript-lime focus-visible:pl-[.25em] focus-visible:text-offscript-lime";

export function ApplicationNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { loggedIn, setLoggedIn } = usePrototypeState();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { openQuickView } = useQuickView();

  const isActive = (href: string) =>
    href === routes.appHome
      ? pathname === "/" || pathname === routes.appHome
      : pathname === href || pathname.startsWith(`${href}/`);

  const links = loggedIn
    ? [
        ["Home", routes.appHome],
        ["Explore", routes.discovery],
        ["Conversations", routes.conversations],
        ["People", routes.people],
        ["Library", routes.library],
        ["Search", routes.search],
        [`Alerts (${prototypeAlerts.length})`, routes.notifications],
        ["Profile", routes.profile],
      ]
    : [
        ["Home", routes.appHome],
        ["Explore", routes.discovery],
        ["Conversations", routes.conversations],
        ["People", routes.people],
        ["Search", routes.search],
      ];

  return (
    <>
      <nav
        className={`fixed inset-x-0 top-0 flex min-h-[56px] items-center justify-between border-b border-[#2c2c2c] bg-[rgba(23,23,23,0.92)] px-[clamp(16px,4vw,48px)] py-[calc(12px+env(safe-area-inset-top,0px))] backdrop-blur-[14px] ${
          mobileMenuOpen ? "z-[60]" : "z-50"
        }`}
        aria-label="Application navigation"
      >
        <Link
          className="font-display text-xl font-black uppercase leading-none tracking-[.02em] text-inherit no-underline [font-stretch:80%]"
          href={routes.appHome}
        >
          OFFSCRIPT<i className="text-offscript-lime">.</i>
        </Link>
        <div className="flex flex-1 items-center justify-end gap-[clamp(12px,2vw,26px)] max-[820px]:hidden">
          {links.slice(0, 5).map(([label, href]) =>
            label === "Search" ? (
              <button
                className="border-b-2 border-transparent py-1 text-sm text-offscript-muted"
                type="button"
                onClick={() => setSearchOpen(true)}
                key={href}
              >
                Search
              </button>
            ) : (
              <Link
                className={`border-b-2 py-1 text-sm no-underline transition-colors ${
                  isActive(href)
                    ? "border-offscript-lime text-offscript-text"
                    : "border-transparent text-offscript-muted hover:text-offscript-text"
                }`}
                href={href}
                key={href}
              >
                {label}
              </Link>
            ),
          )}
          {loggedIn ? (
            <>
              {links.slice(5).map(([label, href]) =>
                label === "Search" ? (
                  <button
                    className="border-b-2 border-transparent py-1 text-sm text-offscript-muted"
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    key={href}
                  >
                    Search
                  </button>
                ) : label === "Profile" ? (
                  <div className="relative" key={href}>
                    <button
                      className={`border-b-2 py-1 text-sm ${isActive(href) ? "border-offscript-lime text-offscript-text" : "border-transparent text-offscript-muted"}`}
                      type="button"
                      aria-expanded={profileMenuOpen}
                      onClick={() => setProfileMenuOpen((open) => !open)}
                    >
                      Profile
                    </button>
                    {profileMenuOpen && (
                      <div className="absolute right-0 top-[38px] w-[180px] border border-[#3a3a3a] bg-offscript-surface p-1 shadow-[0_16px_40px_rgba(0,0,0,.35)]">
                        <Link className="block px-3 py-2 text-sm no-underline hover:bg-[#303030]" href={routes.profile} onClick={() => setProfileMenuOpen(false)}>Own profile</Link>
                        <Link className="block px-3 py-2 text-sm no-underline hover:bg-[#303030]" href={routes.settings} onClick={() => setProfileMenuOpen(false)}>Settings</Link>
                        <button className="block w-full px-3 py-2 text-left text-sm text-offscript-muted hover:bg-[#303030]" type="button" onClick={() => { setLoggedIn(false); setProfileMenuOpen(false); }}>Log out</button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    className={`border-b-2 py-1 text-sm no-underline transition-colors ${
                      isActive(href)
                        ? "border-offscript-lime text-offscript-text"
                        : "border-transparent text-offscript-muted hover:text-offscript-text"
                    }`}
                    href={href}
                    key={href}
                  >
                    {label}
                  </Link>
                ),
              )}
            </>
          ) : (
            <>
              <button
                className="border-b-2 border-transparent py-1 text-sm text-offscript-muted"
                type="button"
                onClick={() => router.push(`${routes.auth}?mode=login`)}
              >
                Sign in
              </button>
              <button
                className="rounded-[3px] bg-offscript-lime px-4 py-2 text-sm font-semibold text-[#171717]"
                type="button"
                onClick={() => router.push(`${routes.auth}?mode=signup`)}
              >
                Join OFFSCRIPT
              </button>
            </>
          )}
        </div>
        <div className="hidden items-center gap-4 max-[820px]:flex">
          <button
            className="border-b-2 border-offscript-lime py-1 font-mono text-xs uppercase"
            type="button"
            onClick={() => setSearchOpen(true)}
          >
            Search
          </button>
          <button
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-application-menu"
            className="relative z-[61] border-b-2 border-offscript-lime py-1.5 font-mono text-[13px] font-medium uppercase tracking-[.1em]"
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      <div
        aria-hidden={!mobileMenuOpen}
        aria-label="Application menu"
        aria-modal={mobileMenuOpen}
        className="menu-panel fixed inset-0 z-[55] flex flex-col justify-center overflow-auto bg-offscript-background px-[clamp(16px,5vw,72px)] pb-12 pt-[calc(96px+env(safe-area-inset-top,0px))] min-[821px]:hidden"
        data-open={mobileMenuOpen ? "true" : "false"}
        id="mobile-application-menu"
        role="dialog"
      >
        <nav aria-label="Mobile application menu" className="flex flex-col">
          {links.map(([label, href]) =>
            label === "Search" ? (
              <button
                className={`${menuItemClass} text-left`}
                key={href}
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
              >
                Search
              </button>
            ) : (
              <Link
                className={`${menuItemClass} no-underline ${
                  isActive(href) ? "text-offscript-lime" : ""
                }`}
                href={href}
                key={href}
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => setMobileMenuOpen(false)}
              >
                {label}
              </Link>
            ),
          )}
          {!loggedIn && (
            <>
              <button
                className={menuItemClass}
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => {
                  setMobileMenuOpen(false);
                  router.push(`${routes.auth}?mode=login`);
                }}
              >
                Sign in
              </button>
              <button
                className={`${menuItemClass} text-offscript-lime`}
                type="button"
                tabIndex={mobileMenuOpen ? 0 : -1}
                onClick={() => {
                  setMobileMenuOpen(false);
                  router.push(`${routes.auth}?mode=signup`);
                }}
              >
                Join OFFSCRIPT
              </button>
            </>
          )}
        </nav>
        <p className="mono mt-7">Forget the algorithm. Go off script.</p>
      </div>

      {loggedIn ? (
        <nav
          className="fixed inset-x-0 bottom-0 z-50 hidden justify-around bg-[rgba(23,23,23,0.94)] px-1 pb-[calc(8px+env(safe-area-inset-bottom,0px))] pt-2 backdrop-blur-xl max-[820px]:flex"
          aria-label="Mobile application navigation"
        >
          {[
            ["Home", routes.appHome],
            ["Explore", routes.discovery],
            ["Conversations", routes.conversations],
            ["People", routes.people],
            ["Search", routes.search],
            ["Library", routes.library],
            [`Alerts (${prototypeAlerts.length})`, routes.notifications],
            ["Profile", routes.profile],
          ].map(([label, href]) =>
            label === "Search" ? (
              <button
                className="min-w-0 flex-1 border-t-2 border-transparent px-0.5 py-2 font-mono text-[10px] text-offscript-muted"
                type="button"
                onClick={() => setSearchOpen(true)}
                key={href}
              >
                Search
              </button>
            ) : (
              <Link
                className={`min-w-0 flex-1 border-t-2 px-0.5 py-2 text-center font-mono text-[10px] no-underline ${
                  isActive(href)
                    ? "border-offscript-lime text-offscript-lime"
                    : "border-transparent text-offscript-muted"
                }`}
                aria-label={label}
                href={href}
                key={href}
              >
                {label === "Conversations" ? "Discuss" : label}
              </Link>
            ),
          )}
        </nav>
      ) : null}

      {searchOpen && (
        <SearchOverlay
          titles={titles}
          value={searchText}
          onValueChange={setSearchText}
          onClose={() => setSearchOpen(false)}
          onSelect={(title) => {
            setSearchOpen(false);
            openQuickView(title);
          }}
          onFullSearch={() => {
            setSearchOpen(false);
            const query = searchText.trim();
            router.push(
              query
                ? `${routes.search}?q=${encodeURIComponent(query)}`
                : routes.search,
            );
          }}
        />
      )}

    </>
  );
}
