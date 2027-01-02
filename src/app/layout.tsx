import type { Viewport } from "next";
import type { Metadata } from "next";
import { PrototypeStateProvider } from "@/components/providers/PrototypeStateProvider";
import { SeriesProgressProvider } from "@/components/providers/SeriesProgressProvider";
import { PublishingProvider } from "@/components/publish/Publishing";
import "./globals.css";
import { QuickViewProvider } from "@/hooks/useQuickView";
import { QuickView } from "@/components/title/QuickView";
import { PreviewControls } from "@/components/layout/PreviewControls";
import { ApplicationNavigation } from "@/components/navigation/ApplicationNavigation";
import { PreviewStateBoundary } from "@/components/layout/PreviewStateBoundary";
import { NavigationHistoryProvider } from "@/components/providers/NavigationHistoryProvider";

export const metadata: Metadata = {
  title: "OFFSCRIPT. — Go off script",
  description: "Discover films, series and the people who watch them.",
  icons: {
    icon: "/icon.svg",
  },
};

// Lets env(safe-area-inset-*) report real values on notched phones.
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-offscript-background font-sans text-offscript-text">
        <PrototypeStateProvider>
          <PublishingProvider>
            <NavigationHistoryProvider>
              <QuickViewProvider>
                <QuickView />
                <SeriesProgressProvider>
                  <ApplicationNavigation />
                  <PreviewStateBoundary>{children}</PreviewStateBoundary>
                  <PreviewControls />
                </SeriesProgressProvider>
              </QuickViewProvider>
            </NavigationHistoryProvider>
          </PublishingProvider>
        </PrototypeStateProvider>
      </body>
    </html>
  );
}
