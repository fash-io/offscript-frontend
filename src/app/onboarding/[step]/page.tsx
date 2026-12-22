import { Suspense } from "react";
import OnboardingClient from "@/components/app/OnboardingClient";

export function generateStaticParams() {
  return [
    { step: "1" },
    { step: "2" },
    { step: "3" },
    { step: "4" },
    { step: "done" },
  ];
}

export default async function OnboardingPage({
  params,
}: PageProps<"/onboarding/[step]">) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-offscript-background" />}>
      <OnboardingContent params={params} />
    </Suspense>
  );
}

async function OnboardingContent({
  params,
}: Pick<PageProps<"/onboarding/[step]">, "params">) {
  const { step } = await params;
  return <OnboardingClient step={step} />;
}
