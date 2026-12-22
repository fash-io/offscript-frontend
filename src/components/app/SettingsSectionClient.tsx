"use client";

import Link from "next/link";
import { useState } from "react";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";
import { MembersOnly } from "@/components/app/MembersOnly";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";

export default function SettingsSectionClient({ section }: { section: string }) {
  const { loggedIn, setLoggedIn } = usePrototypeState();
  const [dialog, setDialog] = useState<"google" | "password" | "delete" | null>(null);
  const [deleteText, setDeleteText] = useState("");
  const [enabled, setEnabled] = useState(true);
  if (!loggedIn) return <MembersOnly pageName="Settings" />;

  const titles: Record<string, string> = {
    account: "Account",
    privacy: "Privacy",
    notifications: "Notifications",
    viewing: "Viewing Preferences",
    appearance: "Appearance",
  };

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <Link className="mono border-b border-offscript-lime pb-1 text-offscript-text no-underline" href="/settings">← Settings</Link>
      <DisplayText as="h1" className="mt-6 text-[clamp(44px,8vw,100px)]">{titles[section] ?? "Settings"}</DisplayText>
      {section === "account" ? (
        <div className="mt-10 max-w-[620px] border-y border-[#333]">
          <div className="border-b border-[#333] py-5"><p className="mono text-offscript-lime">Signed in as</p><p className="mt-2">@you</p></div>
          <button className="block w-full border-b border-[#333] py-5 text-left" type="button" onClick={() => setDialog("password")}>Set a password</button>
          <button className="block w-full border-b border-[#333] py-5 text-left" type="button" onClick={() => setDialog("google")}>Disconnect Google</button>
          <button className="block w-full py-5 text-left text-[#f0a0a0]" type="button" onClick={() => setDialog("delete")}>Delete account</button>
        </div>
      ) : (
        <div className="mt-10 max-w-[620px] border-y border-[#333]">
          {["Privacy", "Emails", "Push alerts", "Spoiler hints", "Compact appearance"].map((label) => (
            <label className="flex items-center justify-between border-b border-[#333] py-5 last:border-b-0" key={label}>
              <span>{label}</span><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
            </label>
          ))}
        </div>
      )}
      {dialog && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center bg-[rgba(10,10,10,.68)] px-4 backdrop-blur-[3px]" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setDialog(null)}>
          <div className="w-full max-w-[440px] rounded-md border border-[#3a3a3a] bg-offscript-surface p-6" role="dialog" aria-modal="true">
            <DisplayText as="h2" className="text-[32px]">{dialog === "google" ? "Disconnect Google?" : dialog === "password" ? "Set a password first" : "Delete account?"}</DisplayText>
            <p className="why mt-4 text-sm">{dialog === "google" ? "Google will no longer be an option for this prototype account." : dialog === "password" ? "Add a password before disconnecting Google." : "This prototype account deletion is illustrative and requires confirmation."}</p>
            {dialog === "delete" && <input className="mt-5 h-12 w-full rounded-[3px] border border-[#4a4a4a] bg-[#171717] px-3.5" value={deleteText} onChange={(event) => setDeleteText(event.target.value)} aria-label="Type DELETE" placeholder="Type DELETE" />}
            <div className="mt-6 flex justify-end gap-3">
              <ActionButton onClick={() => setDialog(null)}>Cancel</ActionButton>
              <ActionButton active={dialog !== "delete" || deleteText === "DELETE"} disabled={dialog === "delete" && deleteText !== "DELETE"} onClick={() => { if (dialog === "delete") setLoggedIn(false); setDialog(null); }}>Confirm</ActionButton>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
