import type { Metadata } from "next";
import { PrototypeStateProvider } from "@/components/providers/PrototypeStateProvider";
import { SeriesProgressProvider } from "@/components/providers/SeriesProgressProvider";
import "./globals.css";
import { QuickViewProvider } from "@/hooks/useQuickView";
import { QuickView } from "@/components/title/QuickView";
import { PreviewControls } from "@/components/layout/PreviewControls";
import { ApplicationNavigation } from "@/components/navigation/ApplicationNavigation";

export const metadata: Metadata = {
  title: "OFFSCRIPT. — Go off script",
  description: "Discover films, series and the people who watch them.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-offscript-background font-sans text-offscript-text">
        <PrototypeStateProvider>
          <QuickViewProvider>
            <QuickView />
            <SeriesProgressProvider>
              <ApplicationNavigation />
              {children}
              <PreviewControls />
            </SeriesProgressProvider>
          </QuickViewProvider>
        </PrototypeStateProvider>
      </body>
    </html>
  );
}
