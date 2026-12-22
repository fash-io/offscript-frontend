"use client";

import Link from "next/link";
import { useState } from "react";
import { AccentButton } from "@/components/shared/AccentButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { MembersOnly } from "@/components/app/MembersOnly";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { titles } from "@/lib/data/titles";

export default function EditMyBestPage() {
  const { loggedIn } = usePrototypeState();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(titles.slice(0, 5).map((title) => title.name));
  if (!loggedIn) return <MembersOnly pageName="Profile" />;

  const matches = titles.filter((title) => title.name.toLowerCase().includes(query.toLowerCase())).slice(0, 6);
  const move = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= selected.length) return;
    setSelected((current) => {
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  };

  return (
    <main className="mx-auto min-h-screen max-w-[1180px] px-[clamp(16px,5vw,72px)] pb-24 pt-[100px] max-md:px-4">
      <Link className="mono border-b border-offscript-lime pb-1 text-offscript-text no-underline" href="/profile">← Profile</Link>
      <DisplayText as="h1" className="mt-6 text-[clamp(44px,8vw,100px)]">Edit My Best</DisplayText>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div>
          <label className="mono mb-2 block" htmlFor="my-best-search">Search titles</label>
          <input id="my-best-search" className="h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-[#171717] px-3.5" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a title" />
          <div className="mt-4 grid gap-2">
            {matches.map((title) => (
              <button key={title.name} type="button" className="flex items-center justify-between border-t border-[#333] py-3 text-left" onClick={() => setSelected((current) => current.includes(title.name) ? current : current.length < 5 ? [...current, title.name] : current)}>
                <span>{title.name}</span><span className="mono">{title.year}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mono mb-3 text-offscript-lime">{selected.length} of 5 selected</p>
          <ol className="border-t border-[#333]">
            {selected.map((name, index) => (
              <li className="flex items-center gap-3 border-b border-[#333] py-3" key={name}>
                <span className="mono w-6">{index + 1}</span><strong className="flex-1">{name}</strong>
                <button type="button" className="mono" aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
                <button type="button" className="mono" aria-label={`Move ${name} down`} disabled={index === selected.length - 1} onClick={() => move(index, 1)}>↓</button>
                <button type="button" className="mono text-offscript-muted" onClick={() => setSelected((current) => current.filter((item) => item !== name))}>Remove</button>
              </li>
            ))}
          </ol>
          <AccentButton className="mt-6 h-12 rounded-[3px] px-6" disabled={selected.length !== 5}>Save My Best</AccentButton>
        </div>
      </div>
    </main>
  );
}
