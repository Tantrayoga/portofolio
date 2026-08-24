import type { Metadata } from "next";
import { Instrument_Serif, Archivo, JetBrains_Mono } from "next/font/google";
import { person } from "@/lib/content";
import SmoothScroll from "@/components/motion/smooth-scroll";
import Preloader from "@/components/motion/preloader";
import Cursor from "@/components/motion/cursor";
import PageTransition from "@/components/motion/page-transition";
import "./globals.css";

/*
  next/font self-hosts and preloads these at build time with size-adjusted
  fallback metrics, so there's no layout shift as they swap in.
*/
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400"],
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
  // Set NEXT_PUBLIC_SITE_URL to the custom domain at deploy time.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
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
    <html
      lang="en"
      className={`${instrument.variable} ${archivo.variable} ${jetbrains.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-card focus:px-4 focus:py-2 focus:rounded-lg focus:border focus:border-rule"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Preloader />
        <Cursor />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}
