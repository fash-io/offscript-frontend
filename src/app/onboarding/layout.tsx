import type { ReactNode } from "react";
import { OnboardingAnswersProvider } from "@/components/app/OnboardingAnswers";

export default function OnboardingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <OnboardingAnswersProvider>{children}</OnboardingAnswersProvider>;
}
