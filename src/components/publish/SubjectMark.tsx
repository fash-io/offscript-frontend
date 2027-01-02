"use client";

import { Artwork } from "@/components/media/Artwork";
import type { Subject } from "@/lib/data/subjects";

/** Poster for titles, initials for people, a lettered tile for everything else. */
export function SubjectMark({
  subject,
  small = false,
}: {
  subject: Subject;
  small?: boolean;
}) {
  const size = small ? "w-6" : "w-10";
  if (subject.title)
    return (
      <span aria-hidden="true" className={`${size} shrink-0`}>
        <Artwork title={subject.title} label="" />
      </span>
    );
  const person = subject.type === "person";
  const initials = subject.name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("");
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center font-display font-black uppercase [font-stretch:62%] ${person ? `rounded-full bg-offscript-surface ${small ? "size-6 text-[10px]" : "size-10 text-base"}` : `${size} ${small ? "h-8 text-sm" : "h-[60px] text-xl"} border border-[var(--color-border)]`}`}
    >
      {person ? initials : subject.name[0]}
    </span>
  );
}
