"use client";

import SettingsSectionClient from "@/components/app/SettingsSectionClient";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { MembersOnly } from "@/components/app/MembersOnly";

export function SettingsPage() {
  const { loggedIn } = usePrototypeState();
  if (!loggedIn) return <MembersOnly pageName="Settings" />;
  return <SettingsSectionClient section="account" listView />;
}
