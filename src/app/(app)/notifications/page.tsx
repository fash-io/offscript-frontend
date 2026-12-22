"use client";

import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { DisplayText } from "@/components/shared/DisplayText";
import { prototypeAlerts } from "@/lib/data/alerts";
import { useState } from "react";
import { MembersOnly } from "@/components/app/MembersOnly";

export default function NotificationsPage() {
  const { loggedIn } = usePrototypeState();
  const [tab, setTab] = useState("All");

  if (!loggedIn) return <MembersOnly pageName="Notifications" />;

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <DisplayText as="h1" className="text-[clamp(48px,9vw,120px)]">
        {loggedIn ? `Alerts (${prototypeAlerts.length})` : "Alerts"}
      </DisplayText>
      <div className="mt-7 flex gap-[clamp(16px,3vw,32px)] overflow-x-auto border-b border-[#333]" role="tablist">
        {["All", "People", "Conversations", "OFFSCRIPT"].map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            className={`shrink-0 border-b-2 pb-3 font-mono text-xs uppercase tracking-[.08em] ${tab === item ? "border-offscript-lime text-offscript-text" : "border-transparent text-offscript-muted"}`}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {prototypeAlerts.length ? (
          prototypeAlerts.map((item) => (
            <p className="border-t border-[#333] py-[18px]" key={item}>{item}</p>
          ))
        ) : (
          <p className="mono mt-5">No notifications in this category.</p>
        )}
      </div>
    </main>
  );
}
