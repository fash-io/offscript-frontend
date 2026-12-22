"use client";

import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Toast } from "@/components/overlays/Toast";
import { useCanvasMotion } from "@/hooks/useCanvasMotion";
import { useToast } from "@/hooks/useToast";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { ClosingSection } from "@/components/home/sections/ClosingSection";
import { ConversationSection } from "@/components/home/sections/ConversationSection";
import { CreditsSection } from "@/components/home/sections/CreditsSection";
import { HeroSection } from "@/components/home/sections/HeroSection";
import { PicksSection } from "@/components/home/sections/PicksSection";
import { RadarSection } from "@/components/home/sections/RadarSection";
import { TrendingSection } from "@/components/home/sections/TrendingSection";
import { routes } from "@/lib/constants/routes";
import { useQuickView } from "@/hooks/useQuickView";
import { AuthenticatedHome } from "./AuthenticatedHome";

export default function HomePage() {
  const { openQuickView } = useQuickView();
  const [toast, setToast] = useToast();
  const { loggedIn } = usePrototypeState();
  const router = useRouter();

  useCanvasMotion();

  const join = () => router.push(`${routes.auth}?mode=signup`);

  if (loggedIn) {
    return <AuthenticatedHome />;
  }

  return (
    <>
      <main id="top" className="relative">
        <HeroSection />
        <TrendingSection onMessage={setToast} />
        <PicksSection onMessage={setToast} />
        <ConversationSection
          onJoin={join}
          onTitleSelect={(title) => openQuickView(title)}
        />
        <RadarSection />
        <ClosingSection onJoin={join} />
      </main>

      <CreditsSection onMessage={setToast} />
      <SiteFooter onMessage={setToast} />

      <Toast message={toast} />
    </>
  );
}
