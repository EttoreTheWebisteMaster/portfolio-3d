import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import {
  Alumni_Sans,
  Caveat,
  Changa_One,
  Instrument_Sans,
  League_Spartan,
  Roboto,
  Tac_One,
} from "next/font/google";
import ButtonFx from "@/components/ui/ButtonFx";
import { meta } from "@/content/copy";
import { siteJsonLd } from "@/lib/jsonLd";
import { MODEL_URL } from "@/lib/assets";
import { OG_BASE, SITE_URL } from "@/lib/site";

import "./globals.css";

const marquee = Tac_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marquee-src",
});
const poster = Alumni_Sans({
  subsets: ["latin"],
  variable: "--font-poster-src",
});
const reading = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-reading-src",
});
const pencil = Caveat({ subsets: ["latin"], variable: "--font-pencil-src" });
// Feeling's own faces, shown only in its case study: fetched when used, never preloaded.
const feelingPoster = Changa_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-feeling-poster-src",
  preload: false,
});
const feelingReading = League_Spartan({
  subsets: ["latin"],
  variable: "--font-feeling-reading-src",
  preload: false,
});
const infnFace = Roboto({
  subsets: ["latin"],
  variable: "--font-infn-src",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "./" },
  title: { default: meta.home.title, template: meta.titleTemplate },
  description: meta.home.description,
  openGraph: {
    title: meta.home.title,
    description: meta.home.description,
    ...OG_BASE,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b0a09" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Start the robot downloading with the HTML, before any script runs.
  preload(MODEL_URL, { as: "fetch", crossOrigin: "anonymous" });
  return (
    // Chrome on iOS stamps its own attributes on the page before React hydrates.
    <html
      lang="en"
      data-loading=""
      suppressHydrationWarning
      className={`${marquee.variable} ${poster.variable} ${reading.variable} ${pencil.variable} ${feelingPoster.variable} ${feelingReading.variable} ${infnFace.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          // The schema is built from our own content module, never from user input.
          dangerouslySetInnerHTML={{ __html: siteJsonLd() }}
        />
        {children}
        <ButtonFx />
      </body>
    </html>
  );
}
