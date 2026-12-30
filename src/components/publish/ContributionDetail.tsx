"use client";

import { useState } from "react";
import { Artwork } from "@/components/media/Artwork";
import { Replies } from "@/components/publish/Replies";
import { Avatar } from "@/components/shared/Avatar";
import { communityPeople } from "@/lib/data/community";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";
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
        <p className="py-10">This post isn’t available. Prototype posts are cleared when the page reloads.</p>
      </PageShell>
    );

  const artwork = titles.find((title) => slugify(title.name) === item.subject);

  const guard = (key: string, spoiler: boolean, body: string) =>
    covered({ ...item, spoiler }) && !revealed.includes(key) ? (
      <button type="button" className="min-h-11 underline" onClick={() => setRevealed([...revealed, key])}>Reveal spoiler</button>
    ) : (
      <p className="my-2 whitespace-pre-wrap leading-relaxed">{body}</p>
    );

  return (
    <PageShell>
      <article className="mx-auto w-full max-w-3xl [overflow-wrap:anywhere]">
        <BackButton />
        <p className="mt-6 font-mono text-xs uppercase text-[#D8FF3E]">{item.kind}{item.topic && ` · ${item.topic}`}{item.subject && ` · ${item.subject.replaceAll("-", " ")}`}</p>
        <p className="mt-4 flex items-center gap-3"><Avatar hue={communityPeople.find((person) => person.username === item.username)?.hue ?? 30} size="small" /> @{item.username}</p>
        {artwork && (
          <span className="mt-4 block w-24"><Artwork title={artwork} variant={artwork.shape} /></span>
        )}
        {item.headline && <h1 className="mt-3 text-3xl font-semibold">{item.headline}</h1>}
        {guard("post", item.spoiler, item.body)}
        {!!item.images?.length && !covered(item) && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {item.images.map((src, index) => (
              // eslint-disable-next-line @next/next/no-img-element -- local object URL
              <img key={src} src={src} alt={`Attachment ${index + 1}`} className="max-h-80 w-full object-contain" />
            ))}
          </div>
        )}

        <button type="button" aria-pressed={liked} onClick={() => setLiked(!liked)} className="mt-4 min-h-11 border border-white/20 px-4 aria-pressed:border-[#D8FF3E]">{liked ? "Liked" : "Like"}</button>
        <Replies key={item.key} post={item} />
      </article>
    </PageShell>
  );
}
