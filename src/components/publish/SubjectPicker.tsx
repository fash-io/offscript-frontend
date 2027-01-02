"use client";

import { useState } from "react";
import { SubjectMark } from "@/components/publish/SubjectMark";
import {
  getSubject,
  subjectLabels,
  subjects,
  type Subject,
  type SubjectRef,
} from "@/lib/data/subjects";
import { slugify } from "@/lib/utils/slug";

export type PickerMode = "primary" | "focus";

const focusTypes = ["film", "series", "person"];

export function SubjectPicker({
  mode,
  kind,
  primary,
  taken,
  recent,
  onPick,
  onBack,
}: {
  mode: PickerMode;
  kind: "thought" | "conversation";
  primary?: SubjectRef;
  taken: (SubjectRef | undefined)[];
  recent: SubjectRef[];
  onPick: (ref: SubjectRef) => void;
  onBack: () => void;
}) {
  const [query, setQuery] = useState("");
  const allowed = (subject?: Subject): subject is Subject =>
    !!subject &&
    !taken.includes(subject.ref) &&
    (mode === "primary" || focusTypes.includes(subject.type));
  const needle = slugify(query);
  const results = needle
    ? subjects
        .filter(
          (subject) =>
            allowed(subject) && slugify(subject.name).includes(needle),
        )
        .sort(
          (a, b) =>
            Number(!slugify(a.name).startsWith(needle)) -
            Number(!slugify(b.name).startsWith(needle)),
        )
        .slice(0, 30)
    : [];
  const recents = recent.map(getSubject).filter(allowed);
  const suggested =
    mode === "focus"
      ? (getSubject(primary)?.related ?? [])
          .map(getSubject)
          .filter(allowed)
          .filter((item) => !recents.includes(item))
          .slice(0, 8)
      : [];
  const categories =
    mode === "primary"
      ? subjects.filter(
          (subject) => subject.type === "category" && allowed(subject),
        )
      : [];

  const list = (heading: string, items: Subject[]) =>
    items.length > 0 && (
      <section aria-label={heading} className="mt-5">
        <h3 className="m-0 font-mono text-xs font-normal text-offscript-muted">
          {heading}
        </h3>
        <ul className="m-0 list-none p-0">
          {items.map((subject) => (
            <li key={subject.ref}>
              <button
                type="button"
                onClick={() => onPick(subject.ref)}
                className="group flex min-h-14 w-full items-center gap-3 border-b border-[var(--color-border)] py-2 text-left"
              >
                <span className="grid w-10 shrink-0 justify-items-center">
                  <SubjectMark subject={subject} />
                </span>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <span className="block font-semibold group-hover:underline">
                    {subject.name}
                  </span>
                  <span className="block truncate text-sm text-offscript-muted">
                    {subject.detail}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-offscript-muted">
                  {subjectLabels[subject.type]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-5 pt-3 md:px-10">
        <button type="button" onClick={onBack} className="min-h-11 text-sm">
          ← Back to writing
        </button>
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && results[0]) onPick(results[0].ref);
          }}
          aria-label={
            mode === "primary"
              ? "Search for a subject"
              : "Search for additional focus"
          }
          placeholder={
            mode === "primary"
              ? "What is this about?"
              : "Films, series and people"
          }
          className="w-full border-0 border-b-2 border-offscript-lime bg-transparent py-2 font-display text-[28px] font-bold focus-visible:!outline-none [font-stretch:75%] placeholder:text-offscript-muted"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8 md:px-10">
        {needle ? (
          <>
            {list("Results", results)}
            {results.length === 0 && (
              <p className="text-offscript-muted">
                Nothing matches “{query}”.{" "}
                {kind === "thought"
                  ? "A thought needs a subject, so try another name."
                  : "A subject is optional for conversations."}
              </p>
            )}
          </>
        ) : (
          <>
            {list("Recent", recents)}
            {list("Suggested", suggested)}
            {categories.length > 0 && (
              <section aria-label="Categories" className="mt-5">
                <h3 className="m-0 font-mono text-xs font-normal text-offscript-muted">
                  Categories
                </h3>
                <div className="flex flex-wrap gap-x-5">
                  {categories.map((subject) => (
                    <button
                      key={subject.ref}
                      type="button"
                      onClick={() => onPick(subject.ref)}
                      className="min-h-11 hover:underline"
                    >
                      {subject.name}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
