"use client";

import Link from "next/link";
import { PageShell } from "@/components/app/PageShell";
import { BackButton } from "@/components/navigation/BackButton";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { entityHref, type Story } from "@/lib/data/feed";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

export function NewsStory({ story }: { story: Story }) {
  const { followedEntities, toggleEntityFollow } = usePrototypeState();

  return (
    <PageShell>
      <article className="mx-auto max-w-[720px] [overflow-wrap:anywhere]">
        <BackButton />
        <p className="m-0 mt-6 text-[13px] text-offscript-muted">
          {formatDiscussionAge(story.minutesAgo)} · {story.certainty}
          {!story.real && " · Sample story"}
        </p>
        <DisplayText as="h1" className="my-4 text-[clamp(38px,7vw,72px)]">
          {story.headline}
        </DisplayText>
        <p className="max-w-[60ch] text-lg leading-relaxed">{story.detail}</p>
        <p className="text-sm text-offscript-muted">Source: {story.source}</p>
        {story.conversationId && (
          <Link
            className="inline-block py-2 text-offscript-lime"
            href={`/conversations/${story.conversationId}`}
          >
            Join the related conversation
          </Link>
        )}
        <ul className="m-0 mt-8 list-none p-0" aria-label="In this story">
          {story.entities.map((entity) => {
            const active = followedEntities.has(entity.id);
            return (
              <li
                key={entity.id}
                className="flex items-center justify-between gap-3 border-t border-[#333] py-3"
              >
                <Link
                  className="py-2 text-lg font-medium no-underline hover:text-offscript-lime"
                  href={entityHref(entity)}
                >
                  {entity.name}
                </Link>
                <ActionButton
                  active={active}
                  aria-pressed={active}
                  aria-label={`${active ? "Following" : "Follow"} ${entity.name}`}
                  onClick={() => toggleEntityFollow(entity.id)}
                >
                  {active ? "Following" : "Follow"}
                </ActionButton>
              </li>
            );
          })}
        </ul>
      </article>
    </PageShell>
  );
}
