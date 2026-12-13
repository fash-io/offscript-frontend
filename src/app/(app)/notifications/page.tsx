"use client";

import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { DisplayText } from "@/components/shared/DisplayText";
import { prototypeAlerts } from "@/lib/data/alerts";

export default function NotificationsPage() {
  const { loggedIn } = usePrototypeState();

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <DisplayText as="h1" className="text-[clamp(48px,9vw,120px)]">
        {loggedIn ? `Alerts (${prototypeAlerts.length})` : "Alerts"}
      </DisplayText>
      {!loggedIn ? (
        <p className="mono mt-5">Sign in to receive follows, replies and taste updates.</p>
      ) : (
        <div className="mt-10">
          {prototypeAlerts.map((item) => (
            <p className="border-t border-[#333] py-[18px]" key={item}>{item}</p>
          ))}
        </div>
      )}
    </main>
  );
}
