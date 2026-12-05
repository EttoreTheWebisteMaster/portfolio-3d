import type { Metadata } from "next";
import { OG_BASE } from "@/lib/site";

import { meta, ui } from "@/content/copy";

export const metadata: Metadata = {
  title: meta.contact.title,
  description: meta.contact.description,
  openGraph: {
    ...OG_BASE,
    title: meta.contact.title,
    description: meta.contact.description,
  },
};

/** The journey layout draws every page; this route owns the URL and the page's one h1. */
export default function Page() {
  return <h1 className="sr-only">{ui.journeyHeading}</h1>;
}
