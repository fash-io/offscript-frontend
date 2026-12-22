"use client";

import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";
import Link from "next/link";
import { MembersOnly } from "@/components/app/MembersOnly";

export default function SettingsPage() {
  const { loggedIn, setLoggedIn } = usePrototypeState();
  if (!loggedIn) return <MembersOnly pageName="Settings" />;

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <DisplayText as="h1" className="text-[clamp(48px,9vw,120px)]">Settings</DisplayText>
      <div className="mt-8 border-y border-[#333]">
        {[
          ["Account", "/settings/account"],
          ["Privacy", "/settings/privacy"],
          ["Notifications", "/settings/notifications"],
          ["Viewing Preferences", "/settings/viewing"],
          ["Appearance", "/settings/appearance"],
        ].map(([label, href]) => (
          <Link className="flex items-center justify-between border-b border-[#333] py-5 text-offscript-text no-underline" href={href} key={href}>
            <span>{label}</span><span className="mono">→</span>
          </Link>
        ))}
      </div>
      <ActionButton className="mt-8" onClick={() => setLoggedIn(false)}>Log out</ActionButton>
    </main>
  );
}
