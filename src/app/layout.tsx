import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Script from "next/script";
import { Geist_Mono, Inter, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "next-themes";

import Chatbot from "@/components/chatbot/chatbot";
import { CompareTray } from "@/components/compare/compare-tray";
import { HashScrollHandler } from "@/components/hash-scroll-handler";
import { RouteProgress } from "@/components/route-progress";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import "./globals.css";

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com | Good finds, better stories",
    template: "%s | Bechedaw.com",
  },
  description:
    "Buy and sell electronics, furniture, vehicles, books, fashion and home appliances across Bangladesh. Verified sellers, secure payments and delivery you can track.",
  applicationName: "Bechedaw",
  keywords: [
    "marketplace",
    "buy and sell",
    "Bangladesh",
    "online shopping",
    "used goods",
    "Bechedaw",
  ],
  openGraph: {
    title: "Bechedaw | Bangladesh's trusted marketplace",
    description:
      "Verified sellers, secure payments and delivery you can track — buy and sell across Bangladesh on Bechedaw.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${body.variable} ${display.variable} ${mono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground antialiased">
        {/* Adds the `js` class before paint; reveal animations are gated on it so
            no-JS visitors (and the prerendered shell) still see content. */}
        <Script id="js-class" strategy="beforeInteractive">
          {`document.documentElement.classList.add('js')`}
        </Script>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delay={150}>
            {/*
              The top progress bar reads the URL (`useSearchParams`), which is a
              request-time value in the static shell — keep it behind a boundary
              so the root layout still prerenders.
            */}
            <Suspense fallback={null}>
              <RouteProgress />
            </Suspense>
            <Suspense fallback={null}>
              <HashScrollHandler />
            </Suspense>
            <div className="flex min-h-dvh flex-col">
              <Suspense fallback={<HeaderFallback />}>
                <SiteHeader />
              </Suspense>
              <div className="flex flex-1 flex-col">{children}</div>
              <SiteFooter />
            </div>
          </TooltipProvider>
          {/* Gemini chatbot — mounted once for the whole site. */}
          <Chatbot />
          {/* Bottom-left shortlist counter; hides itself when the tray is empty. */}
          <CompareTray />
          <Toaster position="top-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}

/**
 * The navbar reads the URL (`usePathname`) and the session, so on a route with
 * a dynamic segment it can only resolve at request time. Cache Components needs
 * it behind a boundary; this keeps the exact header geometry so nothing shifts.
 */
function HeaderFallback() {
  return (
    <header className="bc-glass-header sticky top-0 z-40 border-b">
      <div className="bc-shell grid h-16 grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <div className="h-7 w-28 rounded-md bg-white/12" />
        <div className="hidden items-center gap-3 lg:flex">
          <div className="h-5 w-14 rounded-md bg-white/12" />
          <div className="h-5 w-20 rounded-md bg-white/12" />
          <div className="h-5 w-20 rounded-md bg-white/12" />
          <div className="h-5 w-24 rounded-md bg-white/12" />
          <div className="h-5 w-14 rounded-md bg-white/12" />
        </div>
        <div className="flex items-center justify-end gap-2">
          <div className="size-8 rounded-full bg-white/12" />
          <div className="hidden h-9 w-20 rounded-lg bg-white/12 sm:block" />
        </div>
      </div>
    </header>
  );
}
