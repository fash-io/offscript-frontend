"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { conversations } from "@/lib/data/conversations";
import { titles } from "@/lib/data/titles";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ThreadDialog } from "@/components/overlays/ThreadDialog";
import { Toast } from "@/components/overlays/Toast";
import { useCanvasMotion } from "@/hooks/useCanvasMotion";
import { useToast } from "@/hooks/useToast";
import { usePrototypeState } from "@/components/providers/PrototypeStateProvider";
import { ApplicationNavigation } from "@/components/navigation/ApplicationNavigation";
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
  const [threadIndex, setThreadIndex] = useState<number | null>(null);
  const [threadReplies, setThreadReplies] = useState<string[]>([]);
  const { loggedIn } = usePrototypeState();
  const router = useRouter();

  useCanvasMotion();

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && threadIndex !== null) setThreadIndex(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [threadIndex]);

  const join = () => router.push(`${routes.auth}?mode=signup`);

  if (loggedIn) {
    return (
      <>
        <ApplicationNavigation />
        <AuthenticatedHome />
      </>
    );
  }

  return (
    <>
      <ApplicationNavigation />

      <main id="top" className="relative">
        <HeroSection />
        <TrendingSection onMessage={setToast} />
        <PicksSection onMessage={setToast} />
        <ConversationSection
          onOpen={(index) => {
            setThreadIndex(index);
            setThreadReplies([]);
          }}
          onJoin={join}
          onTitleSelect={(title) => openQuickView(title)}
        />
        <RadarSection />
        <ClosingSection onJoin={join} />
      </main>

      <CreditsSection onMessage={setToast} />
      <SiteFooter onMessage={setToast} />

      {threadIndex !== null && (
        <ThreadDialog
          title={titles[threadIndex]}
          headline={conversations[threadIndex][0]}
          user={conversations[threadIndex][2]}
          replies={threadReplies}
          loggedIn={loggedIn}
          onClose={() => setThreadIndex(null)}
          onJoin={() => {
            setThreadIndex(null);
            join();
          }}
          onReply={(reply) =>
            setThreadReplies((current) => [...current, reply])
          }
        />
      )}


      <Toast message={toast} />
    </>
  );
}
