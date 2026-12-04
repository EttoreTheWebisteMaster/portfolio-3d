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
import { MODEL_URL } from "@/lib/assets";
import { SITE_URL } from "@/lib/site";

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
  title: {
    default: "Ettore Serra · Designer & engineer",
    template: "%s · Ettore Serra",
  },
  description:
    "Ettore Serra, designer and full-stack engineer from Turin. React, Next.js, Three.js and GSAP: interfaces people remember.",
  openGraph: {
    title: "Ettore Serra · Designer & engineer",
    description: "Six years turning ideas into interfaces people remember.",
    type: "website",
    locale: "en_GB",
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
        {children}
        <ButtonFx />
      </body>
    </html>
  );
}
