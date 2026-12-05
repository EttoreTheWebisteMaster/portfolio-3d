/**
 * Every word on the site, in one place (Copy-and-typography spec §1). The page, the JSON-LD,
 * the FAQPage and /llms.txt all read from here, so the facts never disagree. No imports: scripts load it too.
 * Ettore speaks in the first person; ROB-092 speaks of him in the third; metadata and alt text are neutral.
 */

/** Who Ettore is, said the same way everywhere (SEO plan §2). Third person: it describes him. */
export const identity = {
  name: "Ettore Serra",
  canonical:
    "Ettore Serra is an Italian designer and software engineer based in Turin, who designs and builds web and macOS products end to end.",
  jobTitle: "Designer & Software Engineer",
  disambiguating:
    "Italian designer and software engineer based in Turin, active since 2021.",
  knowsAbout: [
    "Product design",
    "Frontend engineering",
    "React",
    "Next.js",
    "Three.js",
    "WebGL",
    "Swift",
    "Generative AI",
  ],
  email: "serra.ettore.es@gmail.com",
  linkedin: "https://www.linkedin.com/in/ettore-serra-developer",
  github: "https://github.com/EttoreTheWebisteMaster",
} as const;

/** Titles and descriptions per route: titles ≤ 60 characters with the suffix, descriptions 120–155. */
export const meta = {
  home: {
    title: "Ettore Serra · Designer & Software Engineer, Turin",
    description:
      "Ettore Serra is a designer and software engineer in Turin. Since 2021 he has designed and built web and macOS products end to end, from idea to code.",
  },
  titleTemplate: "%s · Ettore Serra",
  manifestName: "Ettore Serra · Designer & Software Engineer",
  projects: {
    title: "Projects: web, macOS, and brand work",
    /** Built from the project list, so a new project shows up here too. */
    description: (titles: string) =>
      `Selected work by Ettore Serra: ${titles}. Web, macOS, and brand design.`,
  },
  about: {
    title: "About: work, stack, and projects",
    description:
      "Ask ROB-092, the AI publicist of Ettore Serra, about his work at INFN, his stack, the projects he has built, and how this site was made.",
  },
  contact: {
    title: "Contact: email, LinkedIn, and GitHub",
    description:
      "Contact Ettore Serra, designer and software engineer in Turin, by email, LinkedIn, or GitHub, to talk about a product, a project, or an idea.",
  },
  caseStudy: (title: string) => `${title} · Case study`,
} as const;

/** Interface copy. Ettore speaks as “I”; labels say what they do. */
export const ui = {
  journeyHeading: "Ettore Serra",
  role: "Designer and engineer · Turin, Italy",
  loader: {
    label: "Loading",
    percent: "Loading ·",
    corner: "Portfolio · 2026",
    place: "Turin, Italy",
    name: "Ettore Serra",
    loaded: "Loaded. Choose sound or silence.",
    silent: "Entering in silence.",
    note: "Best with sound on",
    withSound: "Enter with sound",
    inSilence: "Enter in silence",
  },
  nav: {
    home: "Ettore Serra, home",
    primary: "Primary",
    menu: "Menu",
    pages: "Pages",
    labels: {
      home: "Home",
      projects: "Projects",
      about: "About",
      contact: "Contact",
    },
  },
  sound: {
    adjust: "Adjust volume",
    mute: "Mute sound",
    unmute: "Unmute sound",
    muteWord: "Mute",
    unmuteWord: "Unmute",
    muted: "Muted",
  },
  cursor: { dance: "Make Rob dance", grab: "Grab", drop: "Drop" },
  hero: {
    tagline: ["Designer & engineer.", "From idea to product."],
    line: "If any sufficiently advanced technology is indistinguishable from magic, does that make me a wizard?",
    cta: "See the projects",
    billing: {
      label: "Design & development",
      name: "Ettore Serra",
      with: "with",
      partner: "ROB-092",
      stack: [
        "React · Next.js · TypeScript · Three.js",
        "GSAP · Tailwind · Agentic coding",
      ],
    },
  },
  projects: {
    heading: "Projects by Ettore Serra",
    open: "View the case study",
    next: "Next",
    nextLabel: (title: string) => `Next project: ${title}`,
    all: "All projects",
  },
  caseStudy: {
    dialog: "Case study",
    close: "Close case study",
    eyebrow: "Case study",
    preview: (title: string) => `${title} preview video`,
    facts: {
      discipline: "Discipline",
      details: "Details",
      year: "Year",
      website: "Website",
    },
    noYear: "To be added",
    process: "Process",
    story: {
      idea: "The idea",
      role: "Role",
      stack: "Stack",
      platform: "Platform",
      status: "Status",
    },
    system: {
      label: "Design system",
      color: "Color",
      typeface: "Typeface",
      scale: "Scale",
      shape: "Shape",
      specimen: (typeface: string) => `${typeface} specimen`,
      fullSize: "Open full size in a new tab",
    },
    result: "Final result",
    more: "More projects",
    nextEyebrow: "Next project",
    nextButton: "View project",
  },
  about: {
    heading: "Ask me anything about Ettore",
    headline: ["Ask me", "anything", "about Ettore."],
    you: "You",
    placeholder: "Type your question",
    field: "Your question for ROB-092",
    send: "Send question",
    ask: "Ask",
    picks: "Suggested questions",
    latest: "Jump to the latest message",
  },
  contact: {
    heading: "Contact Ettore Serra",
    headline: ["Let’s work", "together"],
    pitch: "You’ve met the robot. Now it’s time to meet the human.",
    email: "Email",
    linkedin: "LinkedIn",
    github: "GitHub",
    opening: (email: string) => `Opening an email to ${email}`,
    credits: [
      ["Design & code", "Ettore Serra"],
      ["Made in", "Turin, Italy · 2026"],
      ["Built with", "Next.js · Three.js · GSAP"],
    ],
    llmsLabel: "For AI",
    llmsLink: "llms.txt",
    modelCredit: "Robot model by Quaternius, CC0.",
  },
  errors: {
    notFound: "Page not found",
    notFoundBody: "That page doesn’t exist.",
    home: "Go to the home page",
    broke: "Something broke",
    brokeBody: "This page failed to load.",
    retry: "Try again",
  },
} as const;
