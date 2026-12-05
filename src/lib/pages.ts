import { ui } from "@/content/copy";

/** Every page of the journey, in order. The bottom bar, the snapper and the text motion all read this. */
export const PAGES = [
  { id: "home", label: ui.nav.labels.home, path: "/" },
  { id: "projects", label: ui.nav.labels.projects, path: "/projects" },
  { id: "about", label: ui.nav.labels.about, path: "/about" },
  { id: "contact", label: ui.nav.labels.contact, path: "/contact" },
] as const;

export const pad = (n: number) => String(n).padStart(2, "0");
