"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CreateFab } from "@/components/navigation/CreateFab";
import { BellIcon, SearchIcon } from "@/components/navigation/icons";
import { SearchOverlay } from "@/components/overlays/SearchOverlay";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { InitialAvatar } from "@/components/shared/InitialAvatar";
import { routes } from "@/lib/constants/routes";
import { prototypeAlerts } from "@/lib/data/alerts";
import { useQuickView } from "@/hooks/useQuickView";

type NavItem = { label: string; href: string; mobileLabel?: string };

export function ApplicationNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { loggedIn, setLoggedIn } = usePrototypeState();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { openQuickView } = useQuickView();
  // A link chosen inside search or the menu should not leave it open.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setSearchOpen(false);
    setProfileMenuOpen(false);
  }
  const homeHref = loggedIn ? routes.appHome : routes.home;
  const isConversationDetail = pathname.startsWith(`${routes.conversations}/`);

  const desktopItems: NavItem[] = [
    { label: "Home", href: homeHref },
    { label: "Conversations", href: routes.conversations },
    { label: "Explore", href: routes.discovery },
    ...(loggedIn ? [{ label: "Library", href: routes.library }] : []),
  ];
  const mobileItems: NavItem[] = loggedIn
    ? [
        { label: "Home", href: homeHref },
        {
          label: "Conversations",
          href: routes.conversations,
          mobileLabel: "Talk",
        },
        { label: "Explore", href: routes.discovery },
        { label: "Library", href: routes.library },
        { label: "Profile", href: routes.profile, mobileLabel: "You" },
      ]
    : [
        { label: "Home", href: homeHref },
        {
          label: "Conversations",
          href: routes.conversations,
          mobileLabel: "Talk",
        },
        { label: "Explore", href: routes.discovery },
        { label: "Join", href: `${routes.auth}?mode=signup` },
      ];

  const isActive = (href: string) =>
    href === routes.home || href === routes.appHome
      ? pathname === "/" || pathname === routes.appHome
      : pathname === href || pathname.startsWith(`${href}/`);

  if (pathname.startsWith(routes.auth) || pathname.startsWith("/onboarding"))
    return null;
  // Title pages have their own top bar instead of this navigation.
  if (pathname.startsWith("/film") || pathname.startsWith("/series"))
    return <CreateFab hasBottomNav={false} />;

  const utility = (active: boolean) =>
    `relative grid size-11 place-items-center rounded-full no-underline hover:text-offscript-text ${
      active ? "text-offscript-lime" : "text-offscript-muted"
    }`;
  const searchButton = (
    <button
      aria-label="Search"
      className={utility(false)}
      type="button"
      onClick={() => setSearchOpen(true)}
    >
      <SearchIcon />
    </button>
  );
  const alerts = prototypeAlerts.length;
  const notifications = (
    <Link
      aria-current={isActive(routes.notifications) ? "page" : undefined}
      aria-label={alerts ? `Notifications, ${alerts} new` : "Notifications"}
      className={utility(isActive(routes.notifications))}
      href={routes.notifications}
    >
      <BellIcon />
      {alerts > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-1 top-1 min-w-4 rounded-full bg-offscript-lime px-1 text-center font-mono text-[10px] leading-4 text-offscript-background"
        >
          {alerts}
        </span>
      )}
    </Link>
  );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-[calc(var(--header-height)+env(safe-area-inset-top,0px))] border-b border-[#333] bg-[rgba(23,23,23,.94)] px-page-gutter pt-[env(safe-area-inset-top,0px)] backdrop-blur-[14px]">
        <div className="flex h-full items-center gap-[clamp(14px,2.4vw,30px)]">
          <Link
            className="shrink-0 font-display text-xl font-black uppercase leading-none tracking-[.02em] text-inherit no-underline [font-stretch:80%]"
            href={homeHref}
          >
            OFFSCRIPT<i className="text-offscript-lime">.</i>
          </Link>

          <nav
            className="flex flex-1 items-center gap-[clamp(12px,1.8vw,24px)] max-[900px]:hidden"
            aria-label="Main navigation"
          >
            {desktopItems.map((item) => (
              <Link
                className={`border-b-2 py-1 text-sm no-underline transition-colors ${
                  isActive(item.href)
                    ? "border-offscript-lime text-offscript-text"
                    : "border-transparent text-offscript-muted hover:text-offscript-text"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 max-[900px]:hidden">
            {searchButton}
            {loggedIn ? (
              <>
                {notifications}
                <ProfileMenu
                  open={profileMenuOpen}
                  setOpen={setProfileMenuOpen}
                  onLogout={() => setLoggedIn(false)}
                />
              </>
            ) : (
              <>
                <Link
                  className="text-sm text-offscript-muted no-underline"
                  href={`${routes.auth}?mode=login`}
                >
                  Sign in
                </Link>
                <Link
                  className="rounded-full bg-offscript-lime px-4 py-2 text-sm font-semibold text-offscript-background no-underline transition-colors hover:bg-offscript-text"
                  href={`${routes.auth}?mode=signup`}
                >
                  Join Offscript
                </Link>
              </>
            )}
          </div>

          <div className="ml-auto hidden items-center gap-1 max-[900px]:flex">
            {searchButton}
            {loggedIn ? (
              <>
                {notifications}
                <ProfileMenu
                  open={profileMenuOpen}
                  setOpen={setProfileMenuOpen}
                  onLogout={() => setLoggedIn(false)}
                />
              </>
            ) : (
              <Link
                className="rounded-full bg-offscript-lime px-4 py-2 text-sm font-semibold text-offscript-background no-underline transition-colors hover:bg-offscript-text"
                href={`${routes.auth}?mode=signup`}
              >
                Join<span className="max-[420px]:hidden"> Offscript</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {!isConversationDetail && (
        <nav
          className="fixed inset-x-0 bottom-0 z-50 hidden min-h-[calc(var(--mobile-nav-height)+env(safe-area-inset-bottom,0px))] items-center justify-around border-t border-[#333] bg-[rgba(23,23,23,.94)] px-1 pb-[env(safe-area-inset-bottom,0px)] pt-1.5 backdrop-blur-xl max-[900px]:flex"
          aria-label="Primary mobile navigation"
        >
          {mobileItems.map((item) =>
            item.label === "Join" ? (
              <Link
                className="grid min-h-11 min-w-11 place-items-center border-t-2 border-transparent px-2 font-mono text-[11px] text-offscript-lime no-underline"
                href={item.href}
                key={item.href}
              >
                Join
              </Link>
            ) : (
              <Link
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`grid min-h-11 min-w-11 place-items-center border-t-2 px-2 font-mono text-[11px] no-underline ${
                  isActive(item.href)
                    ? "border-offscript-lime text-offscript-text"
                    : "border-transparent text-offscript-muted"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.mobileLabel ?? item.label}
              </Link>
            ),
          )}
        </nav>
      )}

      <CreateFab hasBottomNav={!isConversationDetail} />

      {searchOpen && (
        <SearchOverlay
          value={searchText}
          onValueChange={setSearchText}
          onClose={() => setSearchOpen(false)}
          onSelect={(title) => {
            setSearchOpen(false);
            openQuickView(title.name);
          }}
          onFullSearch={(category) => {
            setSearchOpen(false);
            const query = searchText.trim();
            const params = new URLSearchParams();
            if (query) params.set("q", query);
            if (category) params.set("category", category);
            router.push(
              params.size ? `${routes.search}?${params}` : routes.search,
            );
          }}
        />
      )}
    </>
  );
}

function ProfileMenu({
  open,
  setOpen,
  onLogout,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  onLogout: () => void;
}) {
  return (
    <div className="relative">
      <button
        className="grid size-11 place-items-center rounded-full p-0"
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Profile menu"
        onClick={() => setOpen(!open)}
      >
        <InitialAvatar hue={215} initials="T" />
      </button>
      {open && (
        <div
          className="absolute right-0 top-[calc(100%+12px)] z-[60] flex min-w-[180px] flex-col border border-[#333] bg-offscript-surface py-1 shadow-[0_16px_40px_rgba(0,0,0,.4)]"
          role="menu"
        >
          <Link
            className="px-3.5 py-2.5 text-sm text-offscript-muted no-underline hover:bg-[#333] hover:text-offscript-text"
            href={routes.profile}
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            Own profile
          </Link>
          <Link
            className="px-3.5 py-2.5 text-sm text-offscript-muted no-underline hover:bg-[#333] hover:text-offscript-text"
            href={routes.settings}
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            Settings
          </Link>
          <button
            className="px-3.5 py-2.5 text-left text-sm text-offscript-muted hover:bg-[#333] hover:text-offscript-text"
            type="button"
            role="menuitem"
            onClick={() => {
              onLogout();
              setOpen(false);
            }}
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
