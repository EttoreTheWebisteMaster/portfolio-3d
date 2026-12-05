import { ui } from "@/content/copy";

/** The journey layout draws every page; this route owns the URL and the page's one h1. Outside the sections, which go inert off-screen. */
export default function Page() {
  return <h1 className="sr-only">{ui.journeyHeading}</h1>;
}
