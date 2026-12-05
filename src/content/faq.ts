/** About: ROB-092’s indexed answers (SEO plan §3). All of them are in the HTML; the chat reveals them. Keywords route a typed question, first match wins. */
export const faq = [
  {
    id: "who",
    question: "Who is Ettore Serra?",
    answer:
      "Ettore Serra is an Italian designer and software engineer based in Turin. He designs and builds web and macOS products end to end, alone or with a team. I’m ROB-092, his publicist. He programmed me too.",
    keywords: [
      "who",
      "name",
      "introduce",
      "bio",
      "background",
      "tell me about",
      "years",
      "long",
      "senior",
      "junior",
      "age",
    ],
  },
  {
    id: "work",
    question: "What does he do?",
    answer:
      "Both halves of the job: he designs the interface, then writes the code that runs it. Mostly frontend and full stack (React, Next.js, Three.js, and TypeScript), plus Swift for Apple platforms and Python for AI tools.",
    keywords: [
      "do",
      "does",
      "work",
      "job",
      "role",
      "design",
      "stack",
      "tech",
      "react",
      "swift",
      "python",
      "language",
      "tool",
      "frontend",
      "full stack",
      "full-stack",
      "typescript",
      "three",
    ],
  },
  {
    id: "infn",
    question: "What did he do at INFN?",
    answer:
      "From October 2023 to December 2025, Ettore Serra was the only developer on his team at INFN, the Italian National Institute for Nuclear Physics. He redesigned and rebuilt INFN Data Cloud, the interface researchers use to deploy and manage cloud resources, and presented it at ISGC 2024 in Taipei.",
    keywords: [
      "infn",
      "nuclear",
      "physics",
      "research",
      "last",
      "last job",
      "company",
      "employer",
    ],
  },
  {
    id: "before",
    question: "Where did he work before INFN?",
    answer:
      "From 2021 to 2023, Ettore was a full-stack developer at ICP Informatica in Turin, working on myEsperto, management software for businesses. In the same years he co-founded External Zone, a web agency.",
    keywords: [
      "before",
      "previous",
      "worked",
      "experience",
      "cv",
      "career",
      "icp",
      "esperto",
      "first job",
    ],
  },
  {
    id: "built",
    question: "What has he built?",
    answer:
      "INFN Data Cloud; The Harness, his agentic coding harness; Pausa, a macOS menu-bar app for real breaks; Photo Curator, a local AI that sorts photos and keeps the best; Feeling, an AI-made clothing brand; The Roaster, an AI comedian; branding and sites for Mr Fruitman and External Zone. And this website.",
    keywords: [
      "built",
      "build",
      "project",
      "app",
      "pausa",
      "roaster",
      "feeling",
      "fruitman",
      "external",
      "harness",
      "photo",
      "curator",
      "brand",
    ],
  },
  {
    id: "site",
    question: "How was this site built?",
    answer:
      "Next.js, React Three Fiber on one persistent 3D canvas, and GSAP. I’m a real-time 3D model, not a video: the model is by Quaternius, and everything I do, Ettore built.",
    keywords: [
      "site",
      "website",
      "portfolio",
      "gsap",
      "fiber",
      "canvas",
      "3d",
      "robot",
      "video",
      "how was",
    ],
  },
  {
    id: "next",
    question: "What’s he working toward?",
    answer:
      "Bigger products, built with the same care as this site, by someone who understands both the design and the code.",
    keywords: [
      "toward",
      "future",
      "goal",
      "plan",
      "ambition",
      "want",
      "next step",
      "what’s next",
      "what's next",
    ],
  },
  {
    id: "based",
    question: "Where is Ettore based?",
    answer:
      "Ettore Serra is based in Turin, Italy, where he designs and builds web and macOS products end to end.",
    keywords: [
      "based",
      "where",
      "live",
      "turin",
      "italy",
      "city",
      "location",
      "local",
      "locally",
    ],
  },
  {
    id: "reach",
    question: "How do I contact him?",
    answer:
      "Scroll down to Contact and copy his email, or find him on LinkedIn and GitHub. Yes, “Webiste” is misspelled. He made that account as a kid and kept it.",
    keywords: [
      "contact",
      "reach",
      "email",
      "mail",
      "linkedin",
      "github",
      "phone",
      "call",
      "message",
      "webiste",
      "hire",
      "available",
      "freelance",
      "start",
      "remote",
    ],
  },
] as const;

/** Order the typed-question matcher tries topics in: specific ones first, the catch-alls (“do”, “who”) last. */
export const faqMatchOrder = [
  "reach",
  "before",
  "infn",
  "site",
  "based",
  "next",
  "built",
  "work",
  "who",
] as const;

/** What ROB-092 says outside the answers: third person about Ettore. */
export const rob = {
  greeting:
    "Hi, I’m ROB-092, his AI publicist. Ask about his work, his stack, or what he’s building next.",
  fallback:
    "I only know what’s on his CV. For anything else, ask Ettore directly: his email is one page down.",
  /** Gemini could not answer a typed question (offline, busy, down): the question goes back in the field. */
  offline: "I couldn’t answer that just now. Send it again in a moment.",
  /** Gemini's quota is spent: the field goes, the suggestions stay. */
  spent:
    "I’ve answered all I can for today. The questions below still work, and his email is one page down.",
  /** Follows the answer to a visitor's last typed question of the day. */
  capped:
    "That was your last question for today. The ones below still work, and his email is one page down.",
  firstMeta: "Nice to meet you",
  speaker: "ROB",
  name: "ROB-092",
  role: "Ettore’s AI publicist",
} as const;
