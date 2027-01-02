"use client";

import Link from "next/link";
import { PageShell } from "@/components/app/PageShell";
import { BackButton } from "@/components/navigation/BackButton";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { stories, type Entity } from "@/lib/data/feed";
import { formatDiscussionAge } from "@/lib/data/series-discussions";

/** A stand-in page for an invented person, film or series named in sample news. */
export function SampleEntity({ entity }: { entity: Entity }) {
  const { followedEntities, toggleEntityFollow } = usePrototypeState();
  const active = followedEntities.has(entity.id);

  return (
    <PageShell>
      <div className="mx-auto max-w-[720px] [overflow-wrap:anywhere]">
        <BackButton />
        <p className="m-0 mt-6 text-[13px] text-offscript-muted">
          Sample {entity.type}. Invented for this prototype.
        </p>
        <DisplayText as="h1" className="my-4 text-[clamp(44px,9vw,96px)]">
          {entity.name}
        </DisplayText>
        <ActionButton
          active={active}
          aria-pressed={active}
          onClick={() => toggleEntityFollow(entity.id)}
        >
          {active ? "Following" : "Follow"}
        </ActionButton>
        <h2 className="mt-10 text-lg font-semibold">In the news</h2>
        {stories
          .filter((story) =>
            story.entities.some((item) => item.id === entity.id),
          )
          .sort((a, b) => a.minutesAgo - b.minutesAgo)
          .map((story) => (
            <Link
              key={story.id}
              className="block border-t border-[#333] py-4 no-underline hover:text-offscript-lime"
              href={`/news/${story.id}`}
            >
              <span className="block text-lg">{story.headline}</span>
              <span className="mt-1 block text-[13px] text-offscript-muted">
                {formatDiscussionAge(story.minutesAgo)} · {story.certainty}
              </span>
            </Link>
          ))}
      </div>
    </PageShell>
  );
}
