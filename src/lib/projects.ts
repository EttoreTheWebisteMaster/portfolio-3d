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
  /** The case study's meta description: neutral third person, 120–155 characters. */
  metaDescription: string;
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
    lead: "INFN Cloud’s dashboard for research servers. I redesigned it and rebuilt the code.",
    summary:
      "INFN Cloud is a federated cloud for scientific research, launched in 2021, with five sites around a backbone linking CNAF and Bari. Its dashboard deploys virtual machines, Kubernetes clusters, notebooks, and storage. I redesigned the interface, refactored the code, fixed security issues, and added features until 2025.",
    metaDescription:
      "Case study: Ettore Serra redesigned and rebuilt the INFN Cloud dashboard that researchers use to deploy virtual machines, clusters, notebooks, and storage.",
  },
  {
    title: "Pausa",
    facts: "macOS menu-bar app · SwiftUI · 2026",
    discipline: "Product",
    trailer: "/projects/pausa/trailer-v2.mp4",
    image: "/projects/pausa/thumbnail-v2.webp",
    url: "https://pausa.ettoreserra.it",
    lead: "A macOS menu-bar app that picks a 15-second break for you. I designed and built it.",
    summary:
      "Pausa lives in the macOS menu bar: when it’s time to stop, a wheel picks one of eight kinds of 15-second break, such as move, breathe, or step outside. Breaks of 10 minutes or less raise vigor and lower fatigue (Albulescu et al., 2022, meta-analysis).",
    metaDescription:
      "Pausa is a free macOS menu-bar app by Ettore Serra: a wheel picks one of eight kinds of 15-second break. Designed and built alone in SwiftUI.",
  },
  {
    title: "Feeling",
    facts: "Streetwear store · Next.js · 2024",
    discipline: "Brand & web",
    trailer: "/projects/feeling/trailer-v2.mp4",
    image: "/projects/feeling/thumbnail-v2.webp",
    lead: "A streetwear brand with an AI-made zombie world. I made it, from the brand to the store.",
    summary:
      "Feeling is a streetwear brand built around one neon F, and its first drop, the Neon collection, comes with an AI-made zombie world: a film, campaign images, and ads. The mobile-first store covers collections, product pages, cart, and checkout. I made it alone, from the brand to the code.",
    metaDescription:
      "Feeling is a streetwear brand and mobile-first store by Ettore Serra, with an AI-made zombie world for its first drop, the Neon collection.",
  },
  {
    title: "The Roaster",
    facts: "AI comedian · Next.js · Gemini · 2025",
    discipline: "AI & web",
    trailer: "/projects/the-roaster/trailer.mp4",
    image: "/projects/the-roaster/thumbnail.webp",
    url: "https://the-roaster.vercel.app",
    lead: "An AI stand-up comedian that roasts what you tell it. I built it to learn how AI works.",
    summary:
      "Ettore wanted to learn how AI works, so he built me, his first project on an AI API. He likes stand-up, so I got a stool, a mic, a spotlight, and a crowd that heckles. You type, I think, I roast: he made the art with AI and the rest alone, and I got the talent.",
    metaDescription:
      "The Roaster is an AI comedian by Ettore Serra, built with Next.js and Gemini. Tell it about yourself and it turns the details into a roast.",
  },
  {
    title: "Mr Fruitman",
    facts: "Logo design · Adobe Illustrator · 2022",
    discipline: "Brand & illustration",
    trailer: "/projects/mr-fruitman/trailer.mp4",
    image: "/projects/mr-fruitman/thumbnail.webp",
    lead: "A 1920s cartoon logo for a fruit-skewer vendor on a bicycle. I drew it, from sketch to lettering.",
    summary:
      "Fun, retro, and a bit quirky: that was the brief from a vendor who sells fruit skewers from a bicycle. I listened to swing jazz, studied the 1920s, and drew a vendor tipping a cap, skewer in hand. Then came sketches, color, vector, lettering, and the client’s review.",
    metaDescription:
      "Mr Fruitman is a logo by Ettore Serra for a street vendor who sells topped fruit skewers from a bicycle, drawn as a 1920s rubber-hose cartoon.",
  },
  {
    title: "External Zone",
    facts: "Web agency · HTML, CSS, JavaScript · 2021–2023",
    discipline: "Brand & web",
    trailer: "/projects/external-zone/trailer.mp4",
    image: "/projects/external-zone/thumbnail.webp",
    lead: "A web agency started in 2021 by two 20-year-olds. I co-founded it, brand and code.",
    summary:
      "External Zone started in 2021 in the hills of Piedmont: two 20-year-olds and a web agency. I co-founded it and worked on the brand, the interface, the code, and the marketing. We built our own site in four languages, then websites for clients.",
    metaDescription:
      "External Zone was a web agency in Piedmont, co-founded by Ettore Serra, 2021–2023. He worked on its brand, interface, code, and marketing.",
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
