import type { Metadata } from "next";
import { OG_BASE } from "@/lib/site";

import { meta, ui } from "@/content/copy";
import { PROJECTS } from "@/lib/projects";

const description = meta.projects.description(
  new Intl.ListFormat("en", { type: "conjunction" }).format(
    PROJECTS.map(p => p.title)
  )
);

export const metadata: Metadata = {
  title: meta.projects.title,
  description: description,
  openGraph: {
    ...OG_BASE,
    title: meta.projects.title,
    description: description,
  },
};

/** The journey layout draws every page; this route owns the URL and the page's one h1. */
export default function Page() {
  return <h1 className="sr-only">{ui.journeyHeading}</h1>;
}
