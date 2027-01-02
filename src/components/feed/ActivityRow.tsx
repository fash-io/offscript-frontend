import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/shared/Avatar";
import { communityPeople } from "@/lib/data/community";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

export const nameOf = (username: string) =>
  communityPeople.find((person) => person.username === username)?.name ??
  `@${username}`;

/**
 * One member’s activity, on the same columns as a conversation post. A reply
 * gets a smaller avatar, so it reads as lighter than a Thought or Conversation.
 */
export function ActivityRow({
  username,
  action,
  minutesAgo,
  light = false,
  children,
}: {
  username: string;
  action: ReactNode;
  minutesAgo: number;
  light?: boolean;
  children: ReactNode;
}) {
  const name = nameOf(username);
  return (
    <article className="grid grid-cols-[52px_minmax(0,1fr)] gap-[14px] py-5 [overflow-wrap:anywhere]">
      <Link
        aria-label={`Open @${username}`}
        className="justify-self-center self-start no-underline"
        href={`/members/${username}`}
      >
        <Avatar
          hue={
            communityPeople.find((person) => person.username === username)
              ?.hue ?? 30
          }
          initials={name
            .split(" ")
            .map((part) => part[0])
            .slice(0, 2)
            .join("")}
          size="medium"
          className={light ? "!size-8 !text-[11px]" : ""}
        />
      </Link>
      <div className="min-w-0">
        <p className="meta m-0">
          <Link
            className="font-semibold text-offscript-text no-underline hover:text-offscript-lime"
            href={`/members/${username}`}
          >
            {name}
          </Link>{" "}
          {action} · {formatDiscussionAge(minutesAgo)}
        </p>
        {children}
      </div>
    </article>
  );
}
