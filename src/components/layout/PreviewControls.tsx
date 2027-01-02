"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { routes } from "@/lib/constants/routes";
import {
  usePrototypeState,
  type PreviewState,
  type ThemePreference,
} from "@/components/providers/PrototypeStateProvider";

const stateOptions: { value: PreviewState; label: string }[] = [
  { value: "live", label: "Live" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
];
const themeOptions: ThemePreference[] = ["dark", "light", "system"];
const privateRoutes = ["/library", "/profile", "/notifications", "/settings"];
const routeGroups = [
  {
    label: "Authentication",
    items: [
      { label: "Page: log in", href: `${routes.auth}?mode=login` },
      { label: "Page: sign up", href: routes.authSignup },
      { label: "Forgot password", href: "/auth/forgot" },
      { label: "Quick modal", action: "modal" },
    ],
  },
  {
    label: "Onboarding",
    items: [
      ...[1, 2, 3, 4].map((step) => ({
        label: `Step ${step}`,
        href: `/onboarding/${step}`,
        private: true,
      })),
      { label: "Complete", href: "/onboarding/done", private: true },
    ],
  },
  {
    label: "Library",
    items: [
      { label: "Watchlist", href: "/library/watchlist", private: true },
      { label: "Watching", href: "/library/watching", private: true },
      { label: "Watched", href: "/library/watched", private: true },
      { label: "Collections", href: "/library/collections", private: true },
      { label: "Toggle empty", action: "library-empty" },
    ],
  },
  {
    label: "Own profile",
    items: [
      { label: "Profile", href: routes.profile, private: true },
      { label: "Edit profile", href: "/profile/edit", private: true },
      { label: "Edit My Best", href: "/profile/edit-mybest", private: true },
    ],
  },
  {
    label: "Notifications",
    items: [
      { label: "Feed", href: routes.notifications, private: true },
      { label: "Toggle empty", action: "notifications-empty" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Account", href: "/settings/account", private: true },
      { label: "Privacy", href: "/settings/privacy", private: true },
      {
        label: "Notifications",
        href: "/settings/notifications",
        private: true,
      },
      { label: "Viewing", href: "/settings/viewing", private: true },
      { label: "Appearance", href: "/settings/appearance", private: true },
    ],
  },
] as const;

export function PreviewControls() {
  const {
    loggedIn,
    setLoggedIn,
    theme,
    setTheme,
    previewState,
    setPreviewState,
    previewEmpty,
    togglePreviewEmpty,
    openAuthPrompt,
  } = usePrototypeState();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navigate = (href: string, requiresAuth = false) => {
    if (requiresAuth || privateRoutes.some((route) => href.startsWith(route))) {
      setLoggedIn(true);
    }
    router.push(href);
  };
  const toggleEmpty = (key: "library" | "notifications") => {
    togglePreviewEmpty(key);
    const target =
      key === "library" ? "/library/watchlist" : routes.notifications;
    if (!pathname.startsWith(target)) navigate(target, true);
  };
  const cycleTheme = () => {
    const currentIndex = themeOptions.indexOf(theme);
    setTheme(themeOptions[(currentIndex + 1) % themeOptions.length]);
  };

  if (!open) {
    return (
      <button
        className="fixed bottom-3 left-3 z-[95] rounded-[3px] border border-[#3a3a3a] bg-offscript-surface px-3 py-2 font-mono text-[10px] uppercase text-offscript-muted max-[900px]:bottom-[max(calc(var(--reply-bar,0px)+8px),calc(72px+env(safe-area-inset-bottom,0px)))]"
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open prototype controls"
      >
        Prototype
      </button>
    );
  }

  return (
    <aside
      className="fixed bottom-3 left-3 z-[95] flex max-h-[72vh] w-[min(320px,calc(100vw-24px))] flex-col overflow-auto border border-[#333] bg-[#0f0f0f] font-mono text-[11px] text-[#f4f0e8] shadow-[0_12px_36px_rgba(0,0,0,.45)] max-[900px]:bottom-[max(calc(var(--reply-bar,0px)+8px),calc(72px+env(safe-area-inset-bottom,0px)))]"
      aria-label="Prototype controls"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-[#333] bg-[#0f0f0f] px-2.5 py-2">
        <strong>Prototype</strong>
        <div className="flex items-center gap-1">
          <button
            className="border border-[#444] px-2 py-1 text-[10px] text-offscript-muted"
            type="button"
            aria-pressed={loggedIn}
            onClick={() => setLoggedIn(!loggedIn)}
          >
            {loggedIn ? "Member" : "Guest"}
          </button>
          <button
            className="border border-[#444] px-2 py-1 text-[10px] capitalize text-offscript-muted"
            type="button"
            onClick={cycleTheme}
          >
            {theme}
          </button>
          <button
            className="border border-[#444] px-2 py-1 text-[10px] text-offscript-muted"
            type="button"
            aria-label="Hide prototype panel"
            onClick={() => setOpen(false)}
          >
            Hide
          </button>
        </div>
      </header>

      <section className="border-b border-[#333] px-2.5 py-2">
        <p className="mb-1.5 text-offscript-lime">Page states</p>
        <div className="grid grid-cols-4 gap-1">
          {stateOptions.map((option) => (
            <button
              className={`border px-1 py-1.5 text-center capitalize ${
                previewState === option.value
                  ? "border-offscript-lime bg-offscript-lime text-[#171717]"
                  : "border-[#444] text-offscript-muted"
              }`}
              type="button"
              aria-pressed={previewState === option.value}
              key={option.value}
              onClick={() => setPreviewState(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <div className="pxb">
        {routeGroups.map((group) => (
          <section className="border-b border-[#333] py-1.5" key={group.label}>
            <p className="px-2.5 py-1 text-offscript-lime">{group.label}</p>
            <div className="flex flex-wrap gap-1 px-1.5 pb-1.5">
              {group.items.map((item) => {
                const action = "action" in item ? item.action : undefined;
                const activeEmpty =
                  action === "library-empty"
                    ? previewEmpty.library
                    : action === "notifications-empty"
                      ? previewEmpty.notifications
                      : false;
                return (
                  <button
                    className={`border px-2 py-1 text-left ${
                      activeEmpty
                        ? "border-offscript-lime text-offscript-lime"
                        : "border-[#444] text-offscript-muted hover:text-offscript-text"
                    }`}
                    type="button"
                    aria-pressed={
                      action === "library-empty" ||
                      action === "notifications-empty"
                        ? activeEmpty
                        : undefined
                    }
                    key={item.label}
                    onClick={() => {
                      if (action === "modal") {
                        openAuthPrompt("A guest tried to save a title");
                      } else if (action === "library-empty") {
                        toggleEmpty("library");
                      } else if (action === "notifications-empty") {
                        toggleEmpty("notifications");
                      } else if ("href" in item) {
                        navigate(item.href, "private" in item && item.private);
                      }
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </aside>
  );
}
