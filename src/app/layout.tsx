import type { Metadata } from "next";
import { PrototypeStateProvider } from "@/components/providers/PrototypeStateProvider";
import { SeriesProgressProvider } from "@/components/providers/SeriesProgressProvider";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link
          rel="preload"
          href="/fonts/Archivo-VariableFont_wdth,wght.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="use-credentials"
        />
        <link
          rel="preload"
          href="/fonts/Archivo-Italic-VariableFont_wdth,wght.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="use-credentials"
        />
        <link
          rel="preload"
          href="/fonts/Inter-VariableFont_opsz,wght.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="use-credentials"
        />
        <link
          rel="preload"
          href="/fonts/Inter-Italic-VariableFont_opsz,wght.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="use-credentials"
        />
        <link
          rel="preload"
          href="/fonts/JetBrainsMono-VariableFont_wght.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="use-credentials"
        />
      </head>
      <body className="min-h-screen bg-offscript-background font-sans text-offscript-text">
        <PrototypeStateProvider>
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
        </PrototypeStateProvider>
      </body>
    </html>
  );
}
