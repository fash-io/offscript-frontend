"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Artwork } from "@/components/media/Artwork";
import { BackButton } from "@/components/navigation/BackButton";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { DisplayText } from "@/components/shared/DisplayText";
import { MembersOnly } from "@/components/app/MembersOnly";
import { titles } from "@/lib/data/titles";
import { memberProfiles } from "@/lib/data/member-industry-profiles";
import { slugify } from "@/lib/utils/slug";

const titleBySlug = new Map(
  titles.map((title) => [slugify(title.name), title]),
);
const initialMyBest =
  memberProfiles.tola_3am?.bestSlugs ??
  titles.slice(0, 5).map((title) => slugify(title.name));

const posterSlots = [
  ["47%", "8%", "160px", "-3deg", "8%", "4%", "42%"],
  ["62%", "46%", "128px", "2deg", "52%", "12%", "32%"],
  ["70%", "5%", "180px", "1deg", "30%", "26%", "38%"],
  ["85%", "30%", "112px", "-2deg", "72%", "22%", "24%"],
  ["50%", "60%", "104px", "3deg", "4%", "24%", "26%"],
] as const;

export default function EditMyBestPage() {
  return (
    <Suspense fallback={<main className="min-h-screen" />}>
      <EditMyBest />
    </Suspense>
  );
}

function EditMyBest() {
  const router = useRouter();
  // From onboarding, start empty and return to finish it.
  const onboarding = useSearchParams().get("from") === "onboarding";
  const { loggedIn, myBest, setMyBest } = usePrototypeState();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(() =>
    myBest.length ? [...myBest] : onboarding ? [] : [...initialMyBest],
  );
  if (!loggedIn) return <MembersOnly pageName="Profile" />;

  const matches = titles
    .filter((title) => title.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 8);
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
    router.push(onboarding ? "/onboarding/done" : "/profile");
  };

  return (
    <main className="mx-auto min-h-screen max-w-content px-page-gutter pb-24 pt-[calc(var(--page-top-offset)+env(safe-area-inset-top,0px))] max-md:pb-28">
      <BackButton
        className="mono border-b border-offscript-lime bg-transparent p-0 pb-1 text-offscript-text"
        fallbackHref={onboarding ? "/onboarding/3" : "/profile"}
      >
        {onboarding ? "← Back" : "← Profile"}
      </BackButton>
      <DisplayText as="h1" className="mt-4 text-[clamp(48px,9vw,100px)]">
        Edit my best<span className="text-offscript-lime">.</span>
      </DisplayText>
      <p className="why mt-2 max-w-[56ch]">
        Up to five titles that represent your taste. One is enough to save.
        Search to add, use the arrows to reorder.
      </p>

      <div className="mt-6 grid min-w-0 gap-8 min-[901px]:grid-cols-[minmax(0,1fr)_340px] min-[901px]:gap-[clamp(24px,5vw,64px)]">
        <section className="min-w-0">
          <label className="mono mb-2 block" htmlFor="my-best-search">
            Search movies and TV shows
          </label>
          <input
            id="my-best-search"
            type="search"
            autoComplete="off"
            className="h-12 w-full min-w-0 rounded-[3px] border border-[#4a4a4a] bg-offscript-surface px-3.5 text-offscript-text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a title"
          />
          <div className="mt-3">
            {matches.map((title) => {
              const slug = slugify(title.name);
              const isSelected = selected.includes(slug);
              const isFull = selected.length >= 5;
              return (
                <div
                  className="grid min-w-0 grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 border-t border-[#333] py-2.5"
                  key={slug}
                >
                  <span className="block w-9">
                    <Artwork title={title} variant="p" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate">{title.name}</strong>
                    <span className="mono text-offscript-muted">
                      {title.year} · {title.kind}
                    </span>
                  </span>
                  <button
                    className="rounded-[3px] border border-offscript-text px-3 py-1.5 text-[12px] font-semibold uppercase text-offscript-text transition-colors hover:bg-offscript-text hover:text-offscript-background disabled:cursor-not-allowed disabled:border-[#555] disabled:text-offscript-muted disabled:hover:bg-transparent disabled:hover:text-offscript-muted"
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
                    {isSelected ? "Added" : isFull ? "Full" : "Add"}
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

        <section className="min-w-0">
          <div
            className="relative my-[18px] min-h-[300px] overflow-hidden bg-[linear-gradient(180deg,transparent_0%,hsl(var(--h,30)_45%_30%_/_0.14)_38%,transparent_92%)] max-[900px]:mx-[-16px] max-[900px]:min-h-[min(88vw,360px)]"
            style={{ "--h": 30 } as React.CSSProperties}
            aria-label="Preview of your My Best on your profile"
          >
            {selected.map((slug, index) => {
              const title = titleBySlug.get(slug);
              const slot = posterSlots[index];
              if (!title || !slot) return null;
              return (
                <span
                  className="absolute left-[var(--poster-left)] top-[var(--poster-top)] block w-[var(--poster-width)] rotate-[var(--poster-rotation)] shadow-[0_5px_16px_rgba(0,0,0,.18)] max-[900px]:left-[var(--mobile-left)] max-[900px]:top-[var(--mobile-top)] max-[900px]:w-[var(--mobile-width)]"
                  key={slug}
                  style={
                    {
                      "--poster-left": slot[0],
                      "--poster-top": slot[1],
                      "--poster-width": slot[2],
                      "--poster-rotation": slot[3],
                      "--mobile-left": slot[4],
                      "--mobile-top": slot[5],
                      "--mobile-width": slot[6],
                    } as React.CSSProperties
                  }
                >
                  <Artwork title={title} label="" />
                </span>
              );
            })}
            {selected.length < 5 && (
              <span className="mono absolute bottom-2 left-2 z-[2] border border-[#333] bg-[#0f0f0f] px-2.5 py-1.5 text-offscript-lime">
                {5 - selected.length} slot{5 - selected.length === 1 ? "" : "s"}{" "}
                open
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 border-b border-[#333] pb-2">
            <h2 className="mono text-offscript-lime">My Best order</h2>
            <span className="mono">{selected.length} of 5</span>
          </div>
          <ol className="m-0 list-none p-0">
            {selected.map((slug, index) => {
              const title = titleBySlug.get(slug);
              if (!title) return null;
              return (
                <li
                  className="grid min-w-0 grid-cols-[24px_minmax(0,1fr)_30px_30px_auto] items-center gap-2.5 border-t border-[#333] py-2"
                  key={slug}
                >
                  <span className="mono">{index + 1}</span>
                  <strong className="min-w-0 truncate">{title.name}</strong>
                  <button
                    className="h-[30px] w-[30px] border border-[#333] text-offscript-text disabled:opacity-30"
                    aria-label={`Move ${title.name} up`}
                    disabled={index === 0}
                    type="button"
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    className="h-[30px] w-[30px] border border-[#333] text-offscript-text disabled:opacity-30"
                    aria-label={`Move ${title.name} down`}
                    disabled={index === selected.length - 1}
                    type="button"
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                  <button
                    className="mono whitespace-nowrap bg-transparent p-0 text-offscript-muted hover:text-offscript-text"
                    type="button"
                    onClick={() =>
                      setSelected((current) =>
                        current.filter((item) => item !== slug),
                      )
                    }
                  >
                    REMOVE
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="mono mt-3">{selected.length} of 5 selected</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="min-h-10 rounded-[3px] bg-offscript-lime px-4 font-semibold text-offscript-background transition-colors hover:bg-white disabled:cursor-not-allowed disabled:bg-[#555] disabled:text-[#aaa]"
              disabled={!selected.length}
              type="button"
              onClick={save}
            >
              Save My Best
            </button>
            <button
              className="min-h-10 rounded-[3px] border border-[#4a4a4a] bg-transparent px-4 text-offscript-text hover:border-offscript-text"
              type="button"
              onClick={() =>
                router.push(onboarding ? "/onboarding/3" : "/profile")
              }
            >
              Cancel
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
