import { Suspense } from "react";
import SettingsSectionClient from "@/components/app/SettingsSectionClient";

export function generateStaticParams() {
  return [
    { section: "account" },
    { section: "privacy" },
    { section: "notifications" },
    { section: "viewing" },
    { section: "appearance" },
  ];
}

export default async function SettingsSectionPage({
  params,
}: PageProps<"/settings/[section]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <SettingsSectionContent params={params} />
    </Suspense>
  );
}

async function SettingsSectionContent({
  params,
}: Pick<PageProps<"/settings/[section]">, "params">) {
  const { section } = await params;
  return <SettingsSectionClient section={section} />;
}
