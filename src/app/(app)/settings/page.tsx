"use client";

import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { ActionButton } from "@/components/shared/ActionButton";
import { DisplayText } from "@/components/shared/DisplayText";

export default function SettingsPage() {
  const { loggedIn, setLoggedIn } = usePrototypeState();

  return (
    <main className="min-h-screen px-[clamp(16px,5vw,72px)] pb-[120px] pt-[calc(92px+env(safe-area-inset-top,0px))] max-md:px-4">
      <DisplayText as="h1" className="text-[clamp(48px,9vw,120px)]">Settings</DisplayText>
      {!loggedIn ? (
        <p className="mono mt-5">Sign in to manage your account and preferences.</p>
      ) : (
        <section className="mt-10">
          <p className="mono text-offscript-lime">Account</p>
          <p className="mt-3">Signed in as @you</p>
          <ActionButton className="mt-6" onClick={() => setLoggedIn(false)}>
            Sign out
          </ActionButton>
        </section>
      )}
    </main>
  );
}
