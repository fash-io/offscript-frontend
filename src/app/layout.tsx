import type { Metadata } from "next";
import { PrototypeStateProvider } from "@/components/providers/PrototypeStateProvider";
import { SeriesProgressProvider } from "@/components/providers/SeriesProgressProvider";
import "./globals.css";
import { QuickViewProvider } from "@/hooks/useQuickView";
import { QuickView } from "@/components/title/QuickView";
import { PreviewControls } from "@/components/layout/PreviewControls";

/* eslint-disable @next/next/no-page-custom-font */
export const metadata: Metadata = {
  title: "OFFSCRIPT. — Go off script",
  description: "Discover films, series and the people who watch them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-offscript-background font-sans text-offscript-text">
        <PrototypeStateProvider>
          <QuickViewProvider>
            <QuickView />
            <SeriesProgressProvider>
              {children}
              <PreviewControls />
            </SeriesProgressProvider>
          </QuickViewProvider>
        </PrototypeStateProvider>
      </body>
    </html>
  );
}
