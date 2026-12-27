"use client";

import { ActionButton } from "@/components/shared/ActionButton";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

export function FollowButton({
  username,
  className = "",
}: {
  username: string;
  className?: string;
}) {
  const { following, toggleFollow } = usePrototypeState();
  const active = following.has(username);

  return (
    <ActionButton
      active={active}
      aria-pressed={active}
      className={className}
      onClick={() => toggleFollow(username)}
    >
      {active ? "Following" : "Follow"}
    </ActionButton>
  );
}
