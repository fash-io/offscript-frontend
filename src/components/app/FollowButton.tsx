"use client";

import { useState } from "react";
import { ActionButton } from "@/components/shared/ActionButton";
import { AuthDialog } from "@/components/overlays/AuthDialog";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

export function FollowButton({
  username,
  className = "",
}: {
  username: string;
  className?: string;
}) {
  const { following, loggedIn, setLoggedIn, toggleFollow } =
    usePrototypeState();
  const [authOpen, setAuthOpen] = useState(false);
  const active = following.has(username);

  const toggle = () => {
    if (!loggedIn) {
      setAuthOpen(true);
      return;
    }
    toggleFollow(username);
  };

  return (
    <>
      <ActionButton
        active={active}
        aria-pressed={active}
        className={className}
        onClick={toggle}
      >
        {active ? "Following" : "Follow"}
      </ActionButton>
      {authOpen && (
        <AuthDialog
          mode="join"
          onClose={() => setAuthOpen(false)}
          onSuccess={() => {
            setLoggedIn(true);
            toggleFollow(username);
            setAuthOpen(false);
          }}
        />
      )}
    </>
  );
}
