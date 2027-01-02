"use client";

import Link from "next/link";
import { useState } from "react";
import { Artwork } from "@/components/media/Artwork";
import { Replies } from "@/components/publish/Replies";
import { Avatar } from "@/components/shared/Avatar";
import { communityPeople } from "@/lib/data/community";
import { getSubject } from "@/lib/data/subjects";
import { PageShell } from "@/components/app/PageShell";
import { BackButton } from "@/components/navigation/BackButton";
import { useCovered } from "@/components/publish/useCovered";
import { usePublishing } from "@/components/publish/Publishing";

export function ContributionDetail({ id }: { id: string }) {
  const { items, seen } = usePublishing();
  const [liked, setLiked] = useState(false);
  const [revealed, setRevealed] = useState<string[]>([]);
  const covered = useCovered();
  const item = items.find((entry) => entry.key === id) ?? seen[id];

  if (!item)
    return (
      <PageShell>
        <BackButton />
        <p className="py-10">
          This post isn’t available. Prototype posts are cleared when the page
          reloads.
        </p>
      </PageShell>
    );

  const artwork = getSubject(item.primary)?.title;

  return (
    <PageShell>
      <article className="mx-auto w-full max-w-3xl [overflow-wrap:anywhere]">
        <BackButton />
        <p className="mt-6 font-mono text-xs uppercase text-[#D8FF3E]">
          {item.kind}
          {[item.primary, ...(item.focus ?? [])].map((ref) => {
            const subject = getSubject(ref);
            if (!subject) return null;
            return (
              <span key={subject.ref}>
                {" · "}
                {subject.href ? (
                  <Link href={subject.href}>{subject.name}</Link>
                ) : (
                  subject.name
                )}
              </span>
            );
          })}
        </p>
        <p className="mt-4 flex items-center gap-3">
          <Avatar
            hue={
              communityPeople.find(
                (person) => person.username === item.username,
              )?.hue ?? 30
            }
            size="small"
          />{" "}
          @{item.username}
        </p>
        {artwork && (
          <span className="mt-4 block w-24">
            <Artwork title={artwork} variant={artwork.shape} />
          </span>
        )}
        {/* One cover for the title, text and images together. */}
        {covered(item) && !revealed.includes("post") ? (
          <button
            type="button"
            className="mt-4 block min-h-11 underline"
            onClick={() => setRevealed([...revealed, "post"])}
          >
            Reveal spoiler
          </button>
        ) : (
          <>
            {item.headline && (
              <h1 className="mt-3 text-3xl font-semibold">{item.headline}</h1>
            )}
            <p className="my-2 whitespace-pre-wrap leading-relaxed">
              {item.body}
            </p>
            {!!item.images?.length && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                {item.images.map((src, index) => (
                  // eslint-disable-next-line @next/next/no-img-element -- local object URL
                  <img
                    key={src}
                    src={src}
                    alt={`Attachment ${index + 1}`}
                    className="max-h-80 w-full object-contain"
                  />
                ))}
              </div>
            )}
          </>
        )}

        <button
          type="button"
          aria-pressed={liked}
          onClick={() => setLiked(!liked)}
          className="mt-4 min-h-11 border border-white/20 px-4 aria-pressed:border-[#D8FF3E]"
        >
          {liked ? "Liked" : "Like"}
        </button>
        <Replies key={item.key} post={item} />
      </article>
    </PageShell>
  );
}
