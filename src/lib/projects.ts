type Project = {
  title: string;
  /** Facts line, e.g. platform · stack · year. */
  facts: string;
  discipline: string;
  /** The trailer in /public: it plays on the Projects screen and as the case study backdrop. */
  trailer: string;
  /** Hover thumbnail in /public, also the case study backdrop once its trailer has softened away. */
  image: string;
  /** The live site, shown as a link in the case study hero. */
  url?: string;
  /** Two lines at most. */
  lead: string;
  /** The longer description on the case study hero; falls back to `lead`. */
  summary?: string;
};

/** Projects, in screening order. */
export const PROJECTS: readonly Project[] = [
  {
    title: "INFN Data Cloud",
    facts: "Cloud dashboard · Flask · 2023–2025",
    discipline: "Product & cloud",
    trailer: "/projects/infn-data-cloud/trailer-v2.mp4",
    image: "/projects/infn-data-cloud/thumbnail-v4.webp",
    url: "https://www.cloud.infn.it",
    lead: "I redesigned the dashboard researchers use to launch cloud services.",
    summary:
      "INFN Cloud is a federated cloud for scientific research, launched in 2021. It federates five sites around a backbone linking CNAF and Bari. Its dashboard deploys virtual machines, Kubernetes clusters, notebooks and storage. I redesigned the interface, refactored the code and fixed security issues, then kept adding features until 2025.",
  },
  {
    title: "Pausa",
    facts: "macOS menu-bar app · SwiftUI · 2026",
    discipline: "Product",
    trailer: "/projects/pausa/trailer-v2.mp4",
    image: "/projects/pausa/thumbnail-v2.webp",
    url: "https://pausa.ettoreserra.it",
    lead: "A free macOS menu-bar app that picks your next 15-second break. No account.",
    summary:
      "Pausa lives in the macOS menu bar. When it is time to stop, a wheel picks one of eight kinds of break: move, breathe, snack, water, step outside. Each lasts 15 seconds. Breaks of 10 minutes or less raise vigor and lower fatigue (Albulescu et al., 2022, meta-analysis). I designed and built it alone, from product to visual system to SwiftUI.",
  },
  {
    title: "Feeling",
    facts: "Streetwear store · Next.js · 2024",
    discipline: "Brand & web",
    trailer: "/projects/feeling/trailer-v2.mp4",
    image: "/projects/feeling/thumbnail-v2.webp",
    lead: "An AI-crafted streetwear brand and the store that sells it. Back from the dead.",
    summary:
      "Feeling is a streetwear brand built around one neon F. Its first drop, the Neon collection, comes with an AI-made zombie world: film, campaign images and ads. The mobile-first store covers collections, product, cart and checkout. I made it alone, from brand to code.",
  },
  {
    title: "The Roaster",
    facts: "AI comedian · Next.js · Gemini · 2025",
    discipline: "AI & web",
    trailer: "/projects/the-roaster/trailer.mp4",
    image: "/projects/the-roaster/thumbnail.webp",
    url: "https://the-roaster.vercel.app",
    lead: "I’m an AI comedian. Tell me about yourself. You’ll regret it.",
    summary:
      "Ettore wanted to learn how AI works, so he built me: his first project on an AI API. He likes stand-up, so I got a stool, a mic and a spotlight. You type, I think, I roast. He made the art with AI and the rest alone. I got the talent.",
  },
  {
    title: "Mr Fruitman",
    facts: "Logo design · Adobe Illustrator · 2022",
    discipline: "Brand & illustration",
    trailer: "/projects/mr-fruitman/trailer.mp4",
    image: "/projects/mr-fruitman/thumbnail.webp",
    lead: "A logo for a street vendor who sells topped fruit skewers from a bicycle.",
    summary:
      "Fun, retro and a bit quirky: that was the brief. I listened to swing jazz, studied the 1920s and drew a vendor who tips his cap and holds a skewer. Sketches, colour, vector, lettering, client review.",
  },
  {
    title: "External Zone",
    facts: "Web agency · HTML, CSS, JavaScript · 2021–2023",
    discipline: "Brand & web",
    trailer: "/projects/external-zone/trailer.mp4",
    image: "/projects/external-zone/thumbnail.webp",
    lead: "My first web agency. A lot of mistakes made, a lot learned.",
    summary:
      "External Zone started in 2021 in the hills of Piedmont: two 20-year-olds and a web agency. I co-founded it and worked on the brand, the interface, the code and the marketing. We built our own site and websites for clients. It ran until 2023.",
  },
];

/** Fallback length in seconds until the clip's metadata has loaded. */
export const TRAILER_SECONDS = 10;

/**
 * Shared between the panel (DOM) and the 3D screen, read every frame.
 * `frame` is the stage box in page px, measured from the DOM so the 3D screen can never drift from the grid.
 * `screen` is where the 3D screen ends up in the world, so the projector beam lands exactly on it.
 */
export const view = {
  index: 0,
  /** Counts up each time the cursor lands on a different project row: the crowd reacts. */
  pulse: 0,
  /** A robot is in the visitor's hand: the page must not scroll away. */
  held: false,
  video: null as HTMLVideoElement | null,
  frame: { x: 64, y: 144, w: 644 },
  screen: { x: 0, y: 0, z: 0, w: 1, h: 1 },
};

/** URL part of a project: "The Morning Ledger" → "the-morning-ledger". */
export const slugOf = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const findProject = (slug: string) =>
  PROJECTS.find(project => slugOf(project.title) === slug);
