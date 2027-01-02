"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { usePublishing } from "@/components/publish/Publishing";
import { routes } from "@/lib/constants/routes";

// The visible reply box: Next can keep an earlier page mounted but hidden.
const replyBox = () =>
  [
    ...document.querySelectorAll<HTMLTextAreaElement>('textarea[name="reply"]'),
  ].find((box) => box.getClientRects().length > 0);

const shape =
  "fixed right-4 z-[49] grid h-14 place-items-center min-[901px]:right-6 min-[901px]:!bottom-6 hover:bg-offscript-text rounded-full bg-offscript-lime text-offscript-background shadow-[0_10px_28px_rgba(0,0,0,.5)]";

/** Floating shortcut: create anywhere, or reply on a conversation. */
export function CreateFab({ hasBottomNav }: { hasBottomNav: boolean }) {
  const pathname = usePathname();
  const { open } = usePublishing();
  const { loggedIn } = usePrototypeState();
  const replying = pathname.startsWith(`${routes.conversations}/`);
  const [boxOnScreen, setBoxOnScreen] = useState(false);

  // The reply shortcut steps aside once the reply box itself is on screen.
  useEffect(() => {
    if (!replying) return;
    const check = () => {
      const rect = replyBox()?.getBoundingClientRect();
      setBoxOnScreen(
        Boolean(rect && rect.top < window.innerHeight && rect.bottom > 0),
      );
    };
    const timer = setTimeout(check, 300);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", check);
    };
  }, [replying, pathname]);

  if (!loggedIn) return null;

  const position = {
    bottom: `calc(${hasBottomNav ? "var(--mobile-nav-height) + " : ""}env(safe-area-inset-bottom, 0px) + 16px)`,
  };

  // The Conversations page has its own “Start a conversation” beside the heading.
  if (pathname === routes.conversations) return null;

  if (replying)
    return boxOnScreen ? null : (
      <button
        data-fab
        type="button"
        // Phones have the reply box docked already.
        className={`${shape} px-6 font-semibold max-[900px]:hidden`}
        style={position}
        onClick={() => {
          const box = replyBox();
          box?.scrollIntoView({ block: "center" });
          box?.focus({ preventScroll: true });
        }}
      >
        Reply
      </button>
    );

  return (
    <button
      data-fab
      type="button"
      aria-label="Create a thought or conversation"
      title="Create"
      className={`${shape} w-14 text-3xl leading-none`}
      style={position}
      onClick={() => open()}
    >
      +
    </button>
  );
}
