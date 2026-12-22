"use client";

import Link from "next/link";
import { useState } from "react";
import { AccentButton } from "@/components/shared/AccentButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { MembersOnly } from "@/components/app/MembersOnly";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

export default function EditProfilePage() {
  const { loggedIn } = usePrototypeState();
  const [displayName, setDisplayName] = useState("Maro Kalu");
  const [username, setUsername] = useState("you");
  const [bio, setBio] = useState("Public taste and activity.");
  if (!loggedIn) return <MembersOnly pageName="Profile" />;

  return (
    <main className="mx-auto min-h-screen max-w-[1180px] px-[clamp(16px,5vw,72px)] pb-24 pt-[100px] max-md:px-4">
      <Link className="mono border-b border-offscript-lime pb-1 text-offscript-text no-underline" href="/profile">← Profile</Link>
      <DisplayText as="h1" className="mt-6 text-[clamp(44px,8vw,100px)]">Edit Profile</DisplayText>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div className="grid content-start gap-5">
          <div><label className="mono mb-2 block" htmlFor="edit-name">Display name</label><input id="edit-name" className="h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-[#171717] px-3.5" value={displayName} onChange={(event) => setDisplayName(event.target.value)} /></div>
          <div><label className="mono mb-2 block" htmlFor="edit-username">Username</label><input id="edit-username" className="h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-[#171717] px-3.5" value={username} onChange={(event) => setUsername(event.target.value)} /></div>
          <div><label className="mono mb-2 block" htmlFor="edit-bio">Bio</label><textarea id="edit-bio" className="min-h-[120px] w-full resize-y rounded-[3px] border border-[#4a4a4a] bg-[#171717] p-3.5" value={bio} onChange={(event) => setBio(event.target.value)} /></div>
          <AccentButton className="h-12 w-fit rounded-[3px] px-6" type="button">Save changes</AccentButton>
        </div>
        <aside className="border border-[#333] p-5">
          <p className="mono text-offscript-lime">Live preview</p>
          <div className="mt-5 h-20 w-20 rounded-full bg-offscript-lime text-center text-[42px] font-black leading-[80px] text-offscript-background">{displayName.charAt(0).toUpperCase()}</div>
          <h2 className="mt-5 font-display text-4xl font-black uppercase">{displayName}</h2>
          <p className="mono mt-2">@{username}</p>
          <p className="why mt-5">{bio}</p>
        </aside>
      </div>
    </main>
  );
}
