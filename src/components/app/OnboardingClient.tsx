"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccentButton } from "@/components/shared/AccentButton";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { titles } from "@/lib/data/titles";
import { slugify } from "@/lib/utils/slug";

const people = [["mara.f", "Slow cinema"], ["tola_3am", "New releases"], ["dami", "Endings"], ["sade.s", "International TV"]];

export default function OnboardingClient({ step: stepParam }: { step: string }) {
  const router = useRouter();
  const step = stepParam === "done" ? 5 : Number(stepParam);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [formats, setFormats] = useState<string[]>([]);
  const [followed, setFollowed] = useState<string[]>([]);

  if (step === 5) return (
    <main className="flex min-h-screen items-center justify-center px-5 text-center">
      <div className="max-w-[620px]">
        <p className="mono mb-5 text-offscript-lime">Setup complete</p>
        <DisplayText as="h1" className="text-[clamp(52px,10vw,112px)]">Make yourself at home.</DisplayText>
        <p className="why mx-auto mt-6 max-w-[42ch]">Your profile is ready. You can change every preference later.</p>
        <AccentButton className="mt-8 h-12 rounded-[3px] px-7" onClick={() => router.push("/home")}>Enter OFFSCRIPT</AccentButton>
      </div>
    </main>
  );

  const next = () => router.push(step === 4 ? "/onboarding/done" : `/onboarding/${step + 1}`);

  return (
    <main className="mx-auto flex min-h-screen max-w-[980px] items-center px-5 py-12">
      <div className="w-full">
        <div className="mb-8 flex items-center justify-between">
          <Link className="font-display text-xl font-black uppercase no-underline [font-stretch:80%]" href="/home">OFFSCRIPT<i className="text-offscript-lime">.</i></Link>
          <button className="mono text-offscript-muted underline underline-offset-4" type="button" onClick={() => router.push("/home")}>Skip</button>
        </div>
        <p className="mono mb-4 text-offscript-lime">{step} / 4</p>
        {step === 1 && <>
          <DisplayText as="h1" className="max-w-[12ch] text-[clamp(48px,8vw,92px)]">Make yourself at home.</DisplayText>
          <p className="why mt-5">Add the basics now. You can change them later.</p>
          <div className="mt-8 grid max-w-[560px] gap-5">
            <div><label className="mono mb-2 block text-offscript-text" htmlFor="display-name">Display name</label><input id="display-name" className="h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-[#171717] px-3.5" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="What should we call you?" /></div>
            <div><label className="mono mb-2 block text-offscript-text" htmlFor="username">Username</label><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-offscript-muted">@</span><input id="username" className="h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-[#171717] pl-7 pr-3.5" value={username} onChange={(event) => setUsername(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} placeholder="username" /></div></div>
          </div>
        </>}
        {step === 2 && <>
          <DisplayText as="h1" className="max-w-[12ch] text-[clamp(48px,8vw,92px)]">What are you into?</DisplayText>
          <p className="why mt-5">Pick as many genres and formats as you like.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Drama", "Comedy", "Horror", "Documentary", "Thriller", "Animation", "Romance", "Sci-fi"].map((genre) => <button key={genre} type="button" aria-pressed={genres.includes(genre)} className={`rounded-[3px] border px-4 py-3 ${genres.includes(genre) ? "border-offscript-lime bg-offscript-lime text-offscript-background" : "border-[#4a4a4a]"}`} onClick={() => setGenres((current) => current.includes(genre) ? current.filter((item) => item !== genre) : [...current, genre])}>{genre}</button>)}
          </div>
          <p className="mono mt-8">Formats</p><div className="mt-3 flex gap-2">{["Films", "Series"].map((format) => <button key={format} type="button" aria-pressed={formats.includes(format)} className={`rounded-full border px-4 py-2 text-sm ${formats.includes(format) ? "border-offscript-lime bg-offscript-lime text-offscript-background" : "border-[#4a4a4a]"}`} onClick={() => setFormats((current) => current.includes(format) ? current.filter((item) => item !== format) : [...current, format])}>{format}</button>)}</div>
        </>}
        {step === 3 && <>
          <DisplayText as="h1" className="max-w-[14ch] text-[clamp(48px,8vw,92px)]">Good taste finds good company.</DisplayText>
          <p className="why mt-5">Follow a few members to shape your feed.</p>
          <div className="mt-8 grid gap-px border-y border-[#333]">{people.map(([name, taste]) => <div className="flex items-center justify-between border-b border-[#333] py-4" key={name}><div><strong>@{name}</strong><span className="mono block mt-1">{taste}</span></div><ActionButton active={followed.includes(name)} onClick={() => setFollowed((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])}>{followed.includes(name) ? "Following" : "Follow"}</ActionButton></div>)}</div>
        </>}
        {step === 4 && <>
          <DisplayText as="h1" className="max-w-[12ch] text-[clamp(48px,8vw,92px)]">Your taste. Your picks.</DisplayText>
          <p className="why mt-5">Choose five titles that represent you. You can adjust them later.</p>
          <div className="mt-8 flex flex-wrap gap-3">{titles.slice(0, 10).map((title) => <span key={slugify(title.name)} className="rounded-[3px] border border-[#4a4a4a] px-3 py-2 text-sm">{title.name}</span>)}</div>
        </>}
        <div className="mt-10 flex justify-end"><AccentButton className="h-12 rounded-[3px] px-7" onClick={next}>{step === 4 ? "Finish" : "Continue"}</AccentButton></div>
      </div>
    </main>
  );
}
