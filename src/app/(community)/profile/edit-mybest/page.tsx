"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Artwork } from "@/components/media/Artwork";
import { BackButton } from "@/components/navigation/BackButton";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { DisplayText } from "@/components/shared/DisplayText";
import { MembersOnly } from "@/components/app/MembersOnly";
import { titles } from "@/lib/data/titles";
import { memberProfiles } from "@/lib/data/member-industry-profiles";
import type { Title } from "@/lib/types/title";
import { slugify } from "@/lib/utils/slug";

const titleBySlug = new Map(titles.map((title) => [slugify(title.name), title]));
const initialMyBest =
  memberProfiles.tola_3am?.bestSlugs ??
  titles.slice(0, 5).map((title) => slugify(title.name));

export default function EditMyBestPage() {
  const router = useRouter();
  const { loggedIn, myBest, setMyBest } = usePrototypeState();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(() =>
    myBest.length ? [...myBest] : [...initialMyBest],
  );
  if (!loggedIn) return <MembersOnly pageName="Profile" />;

  const matches = titles
    .filter((title) => title.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 8);
  const selectedTitles = selected
    .map((slug) => titleBySlug.get(slug))
    .filter((title): title is Title => Boolean(title));
  const move = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= selected.length) return;
    setSelected((current) => {
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  };
  const save = () => {
    setMyBest(selected);
    router.push("/profile");
  };

  return (
    <main className="mx-auto min-h-screen max-w-content px-[clamp(16px,5vw,72px)] pb-24 pt-[100px] max-md:px-4">
      <BackButton
        className="mono border-b border-offscript-lime pb-1 text-offscript-text"
        fallbackHref="/profile"
      >
        ← Profile
      </BackButton>
      <DisplayText as="h1" className="mt-6 text-[clamp(44px,8vw,100px)]">
        Edit My Best
      </DisplayText>

      <section className="mt-8 border border-[#3b3b3b] bg-offscript-surface p-5 md:p-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mono mb-1 text-offscript-lime">PROFILE PREVIEW</p>
            <h2 className="font-display text-3xl font-black uppercase [font-stretch:62%]">
              Your five
            </h2>
          </div>
          <span className="mono text-offscript-muted">
            {selected.length} / 5 selected
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {selectedTitles.map((title, index) => (
            <div className="min-w-0" key={slugify(title.name)}>
              <div className="relative">
                <Artwork title={title} variant="p" />
                <span className="mono absolute left-2 top-2 bg-offscript-background px-2 py-1 text-offscript-lime">
                  0{index + 1}
                </span>
              </div>
              <p className="mt-2 truncate font-semibold">{title.name}</p>
              <p className="mono text-offscript-muted">{title.year}</p>
            </div>
          ))}
          {Array.from({ length: Math.max(0, 5 - selectedTitles.length) }, (_, index) => (
            <div
              aria-label="Empty My Best slot"
              className="flex aspect-[2/3] items-center justify-center border border-dashed border-[#555] text-3xl text-offscript-muted"
              key={`empty-${index}`}
            >
              +
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section>
          <label className="mono mb-2 block" htmlFor="my-best-search">
            FIND FILMS & SHOWS
          </label>
          <input
            id="my-best-search"
            className="h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-offscript-surface px-3.5 text-offscript-text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a title"
          />
          <div className="mt-4 border-t border-[#333]">
            {matches.map((title) => {
              const slug = slugify(title.name);
              const isSelected = selected.includes(slug);
              const isFull = selected.length >= 5;
              return (
                <div
                  className="flex items-center gap-3 border-b border-[#333] py-3"
                  key={slug}
                >
                  <span className="w-12 shrink-0">
                    <Artwork title={title} variant="p" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate">{title.name}</strong>
                    <span className="mono text-offscript-muted">
                      {title.year} · {title.kind}
                    </span>
                  </span>
                  <button
                    className="mono min-w-16 rounded-[3px] border border-offscript-lime px-3 py-2 text-offscript-lime transition-colors hover:bg-offscript-lime hover:text-offscript-background disabled:cursor-not-allowed disabled:border-[#555] disabled:text-offscript-muted disabled:hover:bg-transparent disabled:hover:text-offscript-muted"
                    type="button"
                    disabled={isSelected || isFull}
                    onClick={() =>
                      setSelected((current) =>
                        current.includes(slug) || current.length >= 5
                          ? current
                          : [...current, slug],
                      )
                    }
                  >
                    {isSelected ? "ADDED" : "ADD"}
                  </button>
                </div>
              );
            })}
            {!matches.length && (
              <p className="py-5 text-offscript-muted">
                No titles match that search.
              </p>
            )}
          </div>
        </section>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="mono text-offscript-lime">YOUR MY BEST ORDER</h2>
            <span className="mono text-offscript-muted">{selected.length} / 5</span>
          </div>
          <ol className="border-t border-[#333]">
            {selected.map((slug, index) => {
              const title = titleBySlug.get(slug);
              if (!title) return null;
              return (
                <li
                  className="flex items-center gap-3 border-b border-[#333] py-3"
                  key={slug}
                >
                  <span className="mono w-6 text-offscript-lime">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <strong className="min-w-0 flex-1 truncate">{title.name}</strong>
                  <button
                    className="mono px-1 disabled:opacity-30"
                    aria-label={`Move ${title.name} up`}
                    disabled={index === 0}
                    type="button"
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    className="mono px-1 disabled:opacity-30"
                    aria-label={`Move ${title.name} down`}
                    disabled={index === selected.length - 1}
                    type="button"
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                  <button
                    className="mono text-offscript-muted hover:text-offscript-text"
                    type="button"
                    onClick={() =>
                      setSelected((current) => current.filter((item) => item !== slug))
                    }
                  >
                    REMOVE
                  </button>
                </li>
              );
            })}
          </ol>
          <button
            className="mt-6 min-h-12 w-full rounded-[3px] bg-offscript-lime px-6 font-semibold text-offscript-background transition-colors hover:bg-white disabled:cursor-not-allowed disabled:bg-[#555] disabled:text-[#aaa]"
            disabled={selected.length !== 5}
            type="button"
            onClick={save}
          >
            SAVE MY BEST
          </button>
          {selected.length !== 5 && (
            <p className="mono mt-2 text-sm text-offscript-muted">
              Add {5 - selected.length} more{" "}
              {5 - selected.length === 1 ? "title" : "titles"} to save.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
