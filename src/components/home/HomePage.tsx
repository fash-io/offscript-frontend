"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { conversations } from "@/lib/data/conversations";
import { titles } from "@/lib/data/titles";
import type { Title } from "@/lib/types/title";
import { SiteNavigation } from "@/components/layout/SiteNavigation";
import { PreviewControls } from "@/components/layout/PreviewControls";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AuthDialog } from "@/components/overlays/AuthDialog";
import { SearchOverlay } from "@/components/overlays/SearchOverlay";
import { ThreadDialog } from "@/components/overlays/ThreadDialog";
import { Toast } from "@/components/overlays/Toast";
import { useCanvasMotion } from "@/hooks/useCanvasMotion";
import { useScrolled } from "@/hooks/useScrolled";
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
import { DiscoveryPage } from "@/components/community/DiscoveryPage";
import { routes } from "@/lib/constants/routes";
import { useQuickView } from "@/hooks/useQuickView";
import { AuthenticatedHome } from "./AuthenticatedHome";

export default function HomePage() {
  const { openQuickView } = useQuickView();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [auth, setAuth] = useState<"in" | "join" | null>(null);
  const [toast, setToast] = useToast();
  const scrolled = useScrolled();
  const [searchText, setSearchText] = useState("");
  const [threadIndex, setThreadIndex] = useState<number | null>(null);
  const [threadReplies, setThreadReplies] = useState<string[]>([]);
  const { loggedIn, setLoggedIn } = usePrototypeState();
  const router = useRouter();

  useCanvasMotion();

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (search) setSearch(false);
      else if (auth) setAuth(null);
      else if (threadIndex !== null) setThreadIndex(null);
      else if (menu) setMenu(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [auth, menu, search, threadIndex]);

  const join = () => setAuth("join");

  if (loggedIn) {
    return (
      <>
        <ApplicationNavigation />
        <AuthenticatedHome />
        <PreviewControls loggedIn={loggedIn} onChange={setLoggedIn} />
      </>
    );
  }

  return (
    <>
      <SiteNavigation
        loggedIn={loggedIn}
        menuOpen={menu}
        scrolled={scrolled}
        onMenuToggle={() => setMenu((open) => !open)}
        onSearch={() => setSearch(true)}
        onSignIn={() => setAuth("in")}
        onJoin={join}
      />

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

      <PreviewControls loggedIn={loggedIn} onChange={setLoggedIn} />

      {search && (
        <SearchOverlay
          titles={titles}
          value={searchText}
          onValueChange={setSearchText}
          onClose={() => setSearch(false)}
          onFullSearch={() => {
            setSearch(false);
            const query = searchText.trim();
            router.push(
              query
                ? `${routes.search}?q=${encodeURIComponent(query)}`
                : routes.search,
            );
          }}
          onSelect={(title) => {
            setSearch(false);
            openQuickView(title);
          }}
        />
      )}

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

      {auth && (
        <AuthDialog
          mode={auth}
          onClose={() => setAuth(null)}
          onSuccess={() => {
            setAuth(null);
            setLoggedIn(true);
            setToast(
              auth === "in"
                ? "Signed in (prototype)"
                : "Welcome to OFFSCRIPT (prototype)",
            );
          }}
        />
      )}

      <Toast message={toast} />
    </>
  );
}
