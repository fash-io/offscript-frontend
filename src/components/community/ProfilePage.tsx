"use client";

import Link from "next/link";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { DisplayText } from "@/components/shared/DisplayText";
import { routes } from "@/lib/constants/routes";
import { MembersOnly } from "@/components/app/MembersOnly";

export function ProfilePage() {
  const { following, loggedIn } = usePrototypeState();

  if (!loggedIn) return <MembersOnly pageName="Profile" />;

  return (
    <main className="mx-auto max-w-[1180px] px-[clamp(16px,5vw,72px)] pb-[100px] pt-[clamp(112px,14vw,160px)] max-md:px-4 max-md:pt-[100px]">
      <DisplayText as="h1" className="mb-5 text-[clamp(44px,8vw,112px)]">
        @you
      </DisplayText>
      <p className="why">Public taste and activity. Private viewing history stays in Library.</p>
      <p className="mono mt-5">
        Maro Kalu · {following.size} following · 0 followers
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link className="rounded-[3px] border border-[#4a4a4a] px-4 py-[8px] text-sm no-underline" href="/profile/edit">
          Edit Profile
        </Link>
        <Link className="rounded-[3px] border border-offscript-lime px-4 py-[8px] text-sm no-underline" href="/profile/edit-mybest">
          Edit My Best
        </Link>
      </div>
      <section className="mt-12 border-t border-[#333] pt-5">
        <p className="mono text-offscript-lime">Public taste and favourites</p>
        <p className="mono mt-3">No public favourites yet.</p>
      </section>
      <section className="mt-8 border-t border-[#333] pt-5">
        <p className="mono text-offscript-lime">Public collections</p>
        <p className="mono mt-3">No public collections yet.</p>
      </section>
      <section className="mt-8 border-t border-[#333] pt-5">
        <p className="mono text-offscript-lime">Public activity</p>
        <p className="mono mt-3">No recent public activity.</p>
      </section>
      <Link className="mono mt-10 inline-block border-b-2 border-offscript-lime no-underline" href={routes.settings}>
        Settings
      </Link>
    </main>
  );
}
