import type { Metadata } from "next";
import { Fraunces, Archivo, JetBrains_Mono } from "next/font/google";
import { person } from "@/lib/content";
import { PREFS_INIT_SCRIPT } from "@/lib/prefs-script";
import { assertContentValid } from "@/lib/validate-content";
import SmoothScroll from "@/components/motion/smooth-scroll";
import PageTransition from "@/components/motion/page-transition";
import Backdrop from "@/components/three/backdrop";
import CommandPalette from "@/components/command-palette";
import Toaster from "@/components/ui/toaster";
import "./globals.css";
import { siteUrl } from "@/lib/site-url";

// Fails the build if anything in lib/content.ts, lib/media.ts or
// lib/architecture.ts breaks its schema.
assertContentValid();

/*
  next/font self-hosts and preloads these at build time with size-adjusted
  fallback metrics, so there's no layout shift as they swap in.
*/
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
  style: ["normal", "italic"],
  display: "swap",
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${person.name} — Software & Data`,
    template: `%s · ${person.shortName}`,
  },
  description: person.identity,
  openGraph: {
    title: `${person.name} — Software & Data`,
    description: person.identity,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline script below sets data-theme and
    // data-motion on this element before React hydrates it.
    <html
      lang="en"
      className={`${fraunces.variable} ${archivo.variable} ${jetbrains.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* Applies the saved theme and motion choice before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: PREFS_INIT_SCRIPT }} />
        {/* Without JavaScript, hide the boxes reserved for client-only
            islands and show their server-rendered equivalents instead. */}
        <noscript>
          <style>{`.js-only{display:none!important}.no-js-show{display:block!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col text-ink">
        {/* The first focusable element on every page. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:border focus:border-rule focus:bg-card focus:px-4 focus:py-2"
        >
          Skip to main content
        </a>
        <Backdrop />
        <SmoothScroll />
        <PageTransition>{children}</PageTransition>
        <CommandPalette />
        <Toaster />
        <div aria-hidden className="grain" />
      </body>
    </html>
  );
}
