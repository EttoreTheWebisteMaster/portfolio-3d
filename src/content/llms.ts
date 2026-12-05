/** /llms.txt, built from the facts above (SEO plan §4). Third person; plain text for machines. */
export const llms = {
  headings: { facts: "Facts", projects: "Projects", links: "Links" },
  labels: {
    name: "Name",
    role: "Role",
    based: "Based in",
    since: "Working since",
    infn: "INFN, Italian National Institute for Nuclear Physics",
    before: "Before INFN",
    now: "Since 2026",
    education: "Education",
    languages: "Languages",
    stack: "Stack",
    heroLine: "Homepage line, in his own words",
    website: "Website",
    linkedin: "LinkedIn",
    github: "GitHub",
    email: "Email",
  },
  githubNote: "(the typo is intentional: a childhood account)",
  disambiguation:
    "Ettore Serra (not to be confused with the WWI officer who published Ungaretti’s “Il porto sepolto” in 1916)",
  role: "designer and software engineer (frontend and full stack, UX/UI)",
  based: "Turin, Italy. Open to remote work.",
  since: "2021",
  infn: "October 2023–December 2025, the only developer on his team; redesigned and rebuilt INFN Data Cloud and presented it at ISGC 2024 in Taipei",
  before:
    "full-stack developer at ICP Informatica in Turin (2021–2023), building the myEsperto management software; in the same years, co-founded the web agency External Zone",
  now: "independent developer and designer, working on AI agents, LLM APIs and 3D web interfaces",
  education:
    "IT Expert Diploma, I.I.S. Europa Unita, Chivasso (2015–2020); Harvard CS50 and CS50 AI; Google UX Design; PortSwigger Web Security Academy",
  languages: "Italian (native), English (C2), French (basic)",
  stack:
    "React, Next.js, TypeScript, Node.js, Tailwind CSS, Three.js and React Three Fiber, GSAP, Python and FastAPI, Swift and SwiftUI, Docker, Figma",
  heroLine:
    "If any sufficiently advanced technology is indistinguishable from magic, does that make me a wizard? (the first half is Arthur C. Clarke’s third law)",
  projects: [
    [
      "INFN Data Cloud",
      "the interface researchers use to deploy and manage cloud resources (2023–2025)",
    ],
    ["The Harness", "an agentic coding harness"],
    [
      "Pausa",
      "a macOS menu-bar app (SwiftUI) for intentional screen breaks (2026)",
    ],
    [
      "Photo Curator",
      "a local, privacy-first AI that groups photos, removes duplicates, and keeps the best",
    ],
    [
      "Feeling",
      "an AI-driven clothing brand (generative ads, models, product graphics)",
    ],
    ["The Roaster", "an AI comedian that writes personalized roasts"],
    ["Mr Fruitman", "branding for a bike-based fruit-skewer vendor"],
    ["External Zone", "branding and website for a web agency"],
    ["ettoreserra.it", "this portfolio, built around one real-time 3D scene"],
  ],
} as const;
