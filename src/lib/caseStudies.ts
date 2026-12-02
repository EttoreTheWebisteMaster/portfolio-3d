import type { PROJECTS } from "@/lib/projects";
import { slugOf } from "@/lib/projects";

type Project = (typeof PROJECTS)[number];

/** What a case study shows, in as few words as possible: the design does the talking. Keyed by project slug. */
export type CaseStudyContent = {
  /** One sentence: the idea. */
  statement: string;
  role: string;
  stack: string;
  platform: string;
  status: string;
  /** The chapters, as a short list. */
  episodes: readonly {
    id: string;
    title: string;
    line: string;
  }[];
  /** Footage and stills shown in the final result. */
  gallery: readonly {
    kind: "video" | "image";
    src: string;
    alt: string;
  }[];
} & (SystemSpread | SystemPlates);

/** The design system drawn as finished boards, shown as they are. */
type SystemPlates = {
  plates: readonly { src: string; alt: string }[];
};

/** The design system set in type: colour, typeface, scale and shape. */
type SystemSpread = {
  plates?: undefined;
  /** Palette, in the order they are shown. `tone` picks the colour in the stylesheet; `hex` is the same colour, written out. */
  swatches: readonly {
    name: string;
    tone: string;
    hex: string;
  }[];
  typeface: string;
  typeNote: string;
  weights: readonly { name: string; value: number }[];
  weightSample: string;
  /** Every character of the face, set as one drifting line. */
  glyphs: string;
  /** The type scale: `step` picks the size and weight in the stylesheet. */
  scale: readonly {
    step: string;
    role: string;
    size: string;
    sample: string;
  }[];
  /** The shape language, each drawn in the stylesheet by `kind`. */
  shape: readonly { kind: string; label: string; value: string }[];
};

/** A scene's heading is the name of its button in the hero. */
export const episodeTitle = (content: CaseStudyContent, id: string) =>
  content.episodes.find(episode => episode.id === id)?.title ?? "";

const pausa: CaseStudyContent & SystemSpread = {
  statement:
    "Breaks fail when they feel like orders. Pausa lets a wheel choose, so there is nothing to decide. WHO guidelines (2020) advise limiting sedentary time, and any activity that replaces sitting helps.",
  role: "Solo: product, design & code",
  stack: "SwiftUI",
  platform: "macOS 14+",
  status: "Live · free",
  episodes: [
    {
      id: "idea",
      title: "The idea",
      line: "A small 2012 study (Dunstan et al.) found 2-minute walking breaks lowered the glucose response after a drink.",
    },
    {
      id: "system",
      title: "Design system",
      line: "One blue accent, two signals and a soft colour for every break.",
    },
    {
      id: "result",
      title: "Final result",
      line: "Free, 4.2 MB, no account. English, Italian, French and Chinese.",
    },
  ],
  gallery: [
    {
      kind: "video",
      src: "/projects/pausa/trailer-v2.mp4",
      alt: "Pausa trailer",
    },
    {
      kind: "image",
      src: "/projects/pausa/thumbnail-v2.webp",
      alt: "Pausa, free for Mac",
    },
    {
      kind: "video",
      src: "/projects/pausa/case-study/video-2-v2.mp4",
      alt: "The wheel picking one of eight kinds of break",
    },
    {
      kind: "video",
      src: "/projects/pausa/case-study/video-1-v2.mp4",
      alt: "Translating Pausa into Traditional Chinese",
    },
    {
      kind: "image",
      src: "/projects/pausa/case-study/photo-4.webp",
      alt: "Pausa screens: settings, activities, quiz and break timer",
    },
    {
      kind: "image",
      src: "/projects/pausa/case-study/photo-2.webp",
      alt: "Every break lasts 15 seconds",
    },
    {
      kind: "video",
      src: "/projects/pausa/case-study/video-3-v2.mp4",
      alt: "Break reminders arriving as notifications",
    },
  ],
  swatches: [
    { name: "Primary", tone: "brand", hex: "#0058BC" },
    { name: "Secondary", tone: "bg", hex: "#FDFCFF" },
    { name: "Tertiary", tone: "ink", hex: "#1A1A33" },
  ],
  typeface: "SF Pro",
  typeNote:
    "The system font of the Mac in three cuts: Rounded for headings, Text for reading, Mono for the timer.",
  weights: [
    { name: "Regular", value: 400 },
    { name: "Medium", value: 500 },
    { name: "Semibold", value: 600 },
    { name: "Bold", value: 700 },
  ],
  weightSample: "Rest makes you better",
  glyphs:
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 &?!@#%→",
  scale: [
    { step: "record", role: "Display", size: "52", sample: "New record" },
    { step: "title", role: "Title", size: "20", sample: "Well done" },
    { step: "body", role: "Body", size: "13", sample: "Activity description" },
    {
      step: "caption",
      role: "Caption",
      size: "11",
      sample: "Next pause in 18 min",
    },
  ],
  shape: [
    {
      kind: "radius",
      label: "Radius",
      value: "7 to 12 px",
    },
    { kind: "grid", label: "Spacing", value: "4 px base" },
    {
      kind: "shadow",
      label: "Elevation",
      value: "Soft blue glow",
    },
    { kind: "window", label: "Window", value: "320 × 450" },
  ],
};

const feeling: CaseStudyContent = {
  statement:
    "A T-shirt needs a world around it. Feeling starts with a graveyard, a red neon F and the people who rise to wear it.",
  role: "Solo: brand, design & code",
  stack: "Next.js · Prisma · Stripe",
  platform: "Web, mobile-first",
  status: "Built · 2024",
  episodes: [
    {
      id: "idea",
      title: "The idea",
      line: "Back from the dead, ready to slay: one story across the film, the ads and the product.",
    },
    {
      id: "system",
      title: "Design system",
      line: "Black, white and one neon red, so the artwork stays loud.",
    },
    {
      id: "result",
      title: "Final result",
      line: "The Neon collection, from the first frame of the film to checkout.",
    },
  ],
  gallery: [
    {
      kind: "video",
      src: "/projects/feeling/trailer-v2.mp4",
      alt: "Feeling trailer",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-1.webp",
      alt: "Zombie hands reaching around the neon F artwork",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-2.webp",
      alt: "Store screens on red: home, product, cart and menu",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-3.webp",
      alt: "A zombie in the back-printed Neon tee in a graffiti alley",
    },
    {
      kind: "video",
      src: "/projects/feeling/case-study/video-1.mp4",
      alt: "Feeling film: the dead rise in a graveyard under a neon F",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-10.webp",
      alt: "The Neon tee product page and cart",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-4.webp",
      alt: "Three mobile screens under the red Feeling wordmark",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-7.webp",
      alt: "The Neon hoodie from behind on a city street",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-8.webp",
      alt: "A skull-faced model walking in the Neon hoodie",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-6.webp",
      alt: "Five mobile screens: home, collections, product, cart and menu",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-9.webp",
      alt: "A zombie in the Neon tee under a full moon",
    },
    {
      kind: "image",
      src: "/projects/feeling/case-study/photo-5.webp",
      alt: "Zombies in a graveyard facing a giant neon F",
    },
  ],
  swatches: [
    { name: "Primary", tone: "neon", hex: "#E01010" },
    { name: "Secondary", tone: "black", hex: "#000000" },
    { name: "Tertiary", tone: "white", hex: "#FFFFFF" },
  ],
  typeface: "Changa One",
  typeNote:
    "Changa One for the loud words. League Spartan for the shop: prices, sizes and buttons.",
  weights: pausa.weights,
  weightSample: "Wear how you feel",
  glyphs: pausa.glyphs.replace("→", "€"),
  scale: [
    { step: "record", role: "Display", size: "48", sample: "NEON TEE" },
    { step: "title", role: "Title", size: "36", sample: "My Orders" },
    { step: "heading", role: "Heading", size: "24", sample: "Neon collection" },
    { step: "body", role: "Body", size: "14", sample: "Product description" },
    { step: "caption", role: "Caption", size: "12", sample: "Contact support" },
  ],
  shape: [
    { kind: "radius", label: "Radius", value: "Square buttons" },
    { kind: "grid", label: "Spacing", value: "4\u00a0px base" },
    { kind: "shadow", label: "Elevation", value: "Soft shadow" },
    { kind: "window", label: "Container", value: "1400\u00a0px max" },
  ],
};

const theRoaster: CaseStudyContent = {
  statement:
    "A chat box is boring. Give it a face, a stage and a heckling crowd, and it’s a show.",
  role: "Solo: design, code & AI art",
  stack: "Next.js · Gemini 2.5 Flash",
  platform: "Web",
  status: "Live · October 2025",
  episodes: [
    {
      id: "idea",
      title: "The idea",
      line: "His first AI API. I start friendly, collect details, then use them against you.",
    },
    {
      id: "system",
      title: "Design system",
      line: "Curtain red, near-black and white. You’re “Crowd”. I’m “The Roaster”.",
    },
    {
      id: "result",
      title: "Final result",
      line: "Lights off, thinking, talking: I act out every reply. Go on, try me.",
    },
  ],
  gallery: [
    {
      kind: "video",
      src: "/projects/the-roaster/trailer.mp4",
      alt: "The Roaster trailer",
    },
    {
      kind: "image",
      src: "/projects/the-roaster/thumbnail.webp",
      alt: "The Roaster: try to roast me if you can",
    },
    {
      kind: "image",
      src: "/projects/the-roaster/case-study/photo-2.webp",
      alt: "The comedian on a stool under a spotlight, in a gold frame",
    },
    {
      kind: "image",
      src: "/projects/the-roaster/case-study/photo-3.webp",
      alt: "Chat bubbles and stage portraits on a red wall",
    },
    {
      kind: "image",
      src: "/projects/the-roaster/case-study/photo-1.webp",
      alt: "Three phone screens of a roast in progress",
    },
    {
      kind: "image",
      src: "/projects/the-roaster/case-study/photo-4.webp",
      alt: "Four mobile screens: the dare, thinking, the roast and round two",
    },
  ],
  swatches: [
    { name: "Primary", tone: "roast", hex: "#C10007" },
    { name: "Secondary", tone: "stage", hex: "#030712" },
    { name: "Tertiary", tone: "white", hex: "#FFFFFF" },
    { name: "Surface", tone: "field", hex: "#F3F4F6" },
  ],
  typeface: "System sans",
  typeNote: "No custom font. Nobody came here for the typography.",
  weights: [
    { name: "Regular", value: 400 },
    { name: "Semibold", value: 600 },
    { name: "Bold", value: 700 },
  ],
  weightSample: "Try to roast me",
  glyphs: pausa.glyphs,
  scale: [
    {
      step: "record",
      role: "Reply",
      size: "20",
      sample: "So, what brings you here?",
    },
    { step: "title", role: "Button", size: "18", sample: "Reload page" },
    { step: "body", role: "Input", size: "16", sample: "Roast me…" },
    { step: "caption", role: "Label", size: "14", sample: "Crowd" },
  ],
  shape: [
    { kind: "radius", label: "Radius", value: "8 px bubbles, pill input" },
    { kind: "grid", label: "Spacing", value: "4 px base" },
    { kind: "shadow", label: "Elevation", value: "Flat, no shadows" },
    { kind: "window", label: "Column", value: "700 px max" },
  ],
};

const mrFruitman: CaseStudyContent = {
  statement: "A street stall needs a face. So the logo is the vendor.",
  role: "Illustrator",
  stack: "Adobe Illustrator",
  platform: "Digital, print & social",
  status: "Delivered · October 2022",
  episodes: [
    {
      id: "idea",
      title: "The idea",
      line: "The brief: cycling through the city with fruit skewers, in a 1920s mood.",
    },
    {
      id: "system",
      title: "Design system",
      line: "Five plates: mascot, lockup, skewer, palette, process.",
    },
    {
      id: "result",
      title: "Final result",
      line: "The trailer and the final logo.",
    },
  ],
  gallery: [
    {
      kind: "video",
      src: "/projects/mr-fruitman/trailer.mp4",
      alt: "Mr Fruitman trailer",
    },
    {
      kind: "image",
      src: "/projects/mr-fruitman/case-study/photo-1.webp",
      alt: "The final Mr Fruitman logo on sky blue",
    },
  ],
  plates: [
    {
      src: "/projects/mr-fruitman/case-study/ds-1.webp",
      alt: "Plate 1, the mascot: a 1920s rubber-hose street vendor in 9 layers, with his newsboy cap, pie-cut eyes, glove, braces and skewer labelled",
    },
    {
      src: "/projects/mr-fruitman/case-study/ds-2.webp",
      alt: "Plate 2, one mark five ways: primary, wordmark, emblem, small sizes from 200 px or 30 mm, and clear space equal to the disc radius",
    },
    {
      src: "/projects/mr-fruitman/case-study/ds-3.webp",
      alt: "Plate 3, the skewer: chocolate drizzle #613308, berry #D0134F and orange #F49719, sprinkles and the glove that holds it",
    },
    {
      src: "/projects/mr-fruitman/case-study/ds-4.webp",
      alt: "Plate 4, the palette: sky blue #86CEDF, sunny yellow #ECD070, ink #1D1D1B, warm white #FFFEF8, skin #F6C09F, chestnut #6A440F, berry #D0134F and chocolate #613308. Inter Bold supports the drawn lettering",
    },
    {
      src: "/projects/mr-fruitman/case-study/ds-5.webp",
      alt: "Plate 5, 17 versions from sketch to final. Steps: mood, concept, sketch, palette, digitise, font, refine, review and deliver, in Adobe Illustrator",
    },
  ],
};

const infnDataCloud: CaseStudyContent = {
  statement:
    "A researcher needs a cluster, not a manual. The dashboard puts services, deployment status and bookmarks on one page.",
  role: "UX/UI design & development",
  stack: "Python · Flask · JavaScript",
  platform: "Web, responsive",
  status: "In production",
  episodes: [
    {
      id: "idea",
      title: "The idea",
      line: "The old page had no hierarchy: every service looked the same.",
    },
    {
      id: "system",
      title: "Design system",
      line: "INFN blue, a side navigation and one card for every service.",
    },
    {
      id: "result",
      title: "Final result",
      line: "Security tested, presented at ISGC 2024 in Taipei; co-author of five papers.",
    },
  ],
  gallery: [
    {
      kind: "video",
      src: "/projects/infn-data-cloud/trailer-v2.mp4",
      alt: "INFN Cloud Dashboard trailer",
    },
    {
      kind: "image",
      src: "/projects/infn-data-cloud/case-study/photo-7.webp",
      alt: "INFN DataCloud logo",
    },
    {
      kind: "image",
      src: "/projects/infn-data-cloud/case-study/photo-3.webp",
      alt: "The ISGC 2024 hall in Taipei",
    },
    {
      kind: "image",
      src: "/projects/infn-data-cloud/case-study/photo-6.webp",
      alt: "The redesigned Add Port form",
    },
    {
      kind: "image",
      src: "/projects/infn-data-cloud/case-study/photo-1.webp",
      alt: "The new dashboard: deployment report, bookmarks and services",
    },
    {
      kind: "image",
      src: "/projects/infn-data-cloud/case-study/photo-5-v2.webp",
      alt: "The service list with a card for every service",
    },
    {
      kind: "image",
      src: "/projects/infn-data-cloud/case-study/photo-4.webp",
      alt: "Mockups of the deployment flow, screen by screen",
    },
  ],
  swatches: [
    { name: "Primary", tone: "infn", hex: "#162D4D" },
    { name: "Secondary", tone: "white", hex: "#FEFEFE" },
    { name: "Danger", tone: "infn-danger", hex: "#DE2335" },
    { name: "Warning", tone: "infn-warning", hex: "#FFC107" },
  ],
  typeface: "Roboto",
  typeNote: "One family for the whole dashboard: navigation, cards and forms.",
  weights: [
    { name: "Regular", value: 400 },
    { name: "Medium", value: 500 },
    { name: "Bold", value: 700 },
  ],
  weightSample: "Launch a cluster",
  glyphs: pausa.glyphs,
  scale: [
    { step: "record", role: "Display", size: "36", sample: "Dashboard" },
    { step: "title", role: "Title", size: "24", sample: "Virtual machine" },
    { step: "body", role: "Body", size: "16", sample: "Launch a compute node" },
    {
      step: "caption",
      role: "Caption",
      size: "14",
      sample: "Creation completed",
    },
  ],
  shape: [
    { kind: "radius", label: "Radius", value: "Rounded, up to 25 px" },
    { kind: "grid", label: "Spacing", value: "4 px base" },
    { kind: "shadow", label: "Elevation", value: "Soft card shadow" },
    { kind: "window", label: "Sidebar", value: "350 px" },
  ],
};

const externalZone: CaseStudyContent = {
  statement: "The fastest way to learn how an agency works is to start one.",
  role: "Co-founder: UX/UI, code & marketing",
  stack: "HTML · CSS · JavaScript · Photoshop",
  platform: "Web, responsive",
  status: "Closed · 2021–2023",
  episodes: [
    {
      id: "idea",
      title: "The idea",
      line: "A nostalgic, futuristic identity: blur, glitch and moving colour.",
    },
    {
      id: "system",
      title: "Design system",
      line: "Black, white, blue, violet and cyan; Roboto; text that rises letter by letter.",
    },
    {
      id: "result",
      title: "Final result",
      line: "One site in four languages, then client work. Mistakes included.",
    },
  ],
  gallery: [
    {
      kind: "video",
      src: "/projects/external-zone/trailer.mp4",
      alt: "External Zone trailer",
    },
    {
      kind: "image",
      src: "/projects/external-zone/thumbnail.webp",
      alt: "External Zone",
    },
    {
      kind: "image",
      src: "/projects/external-zone/case-study/photo-1.webp",
      alt: "External Zone home page on desktop and mobile",
    },
    {
      kind: "image",
      src: "/projects/external-zone/case-study/photo-2.webp",
      alt: "Five mobile screens: home, menu, what we do, language list and about us",
    },
    {
      kind: "image",
      src: "/projects/external-zone/case-study/photo-3.webp",
      alt: "The about us page on desktop and mobile",
    },
    {
      kind: "image",
      src: "/projects/external-zone/case-study/photo-4.webp",
      alt: "A lot of mistakes made. A lot learned.",
    },
    {
      kind: "image",
      src: "/projects/external-zone/case-study/photo-5.webp",
      alt: "The External Zone wordmark over flowing blue and violet",
    },
  ],
  swatches: [
    { name: "Ink", tone: "black", hex: "#000000" },
    { name: "White", tone: "white", hex: "#FFFFFF" },
    { name: "Blue", tone: "exz-blue", hex: "#3876E8" },
    { name: "Violet", tone: "exz-violet", hex: "#600BDF" },
    { name: "Cyan", tone: "exz-cyan", hex: "#43A5E8" },
  ],
  typeface: "Roboto",
  typeNote: "One family, two weights.",
  weights: [
    { name: "Regular", value: 400 },
    { name: "Bold", value: 700 },
  ],
  weightSample: "External Zone",
  glyphs: pausa.glyphs,
  scale: [
    { step: "record", role: "Title", size: "45", sample: "Chi siamo" },
    { step: "body", role: "Body", size: "18", sample: "Cosa facciamo" },
  ],
  shape: [
    { kind: "radius", label: "Button", value: "Outline, fills on hover" },
    { kind: "grid", label: "Stagger", value: "5 ms per letter" },
    { kind: "shadow", label: "Easing", value: "easeOutExpo" },
    { kind: "window", label: "Text reveal", value: "Rises in 1000 ms" },
  ],
};

const bySlug: Readonly<Record<string, CaseStudyContent>> = {
  "infn-data-cloud": infnDataCloud,
  pausa,
  feeling,
  "the-roaster": theRoaster,
  "mr-fruitman": mrFruitman,
  "external-zone": externalZone,
};

const TBA = "To be added";

/** The standard case study: every project gets it, filled from its own data. A project with its own content in `bySlug` replaces it. */
function template(project: Project): CaseStudyContent {
  const parts = project.facts.split(" · ");
  return {
    statement: project.summary ?? project.lead,
    role: TBA,
    stack: parts.length > 2 ? parts.slice(0, -1).join(" · ") : TBA,
    platform: TBA,
    status: TBA,
    episodes: [
      {
        id: "idea",
        title: "The idea",
        line: "What it is, and why it is worth making.",
      },
      {
        id: "system",
        title: "Design system",
        line: "Colour, type and shape.",
      },
      {
        id: "result",
        title: "Final result",
        line: "The finished project, in use.",
      },
    ],
    gallery: [
      {
        kind: "video",
        src: project.trailer,
        alt: `${project.title} in use`,
      },
      ...(project.image
        ? [{ kind: "image" as const, src: project.image, alt: project.title }]
        : []),
    ],
    swatches: [
      { name: "Primary", tone: "move", hex: "#B02624" },
      { name: "Secondary", tone: "water", hex: "#5F9DC8" },
      { name: "Accent", tone: "breathe", hex: "#E8A43C" },
      { name: "Surface", tone: "tidy", hex: "#F6F0E3" },
      { name: "Paper", tone: "paper", hex: "#EFE6D3" },
      { name: "Ink", tone: "eyes", hex: "#1F1B19" },
    ],
    typeface: TBA,
    typeNote: "The typeface and why it was chosen.",
    weights: pausa.weights,
    weightSample: project.title,
    glyphs: pausa.glyphs,
    scale: pausa.scale,
    shape: pausa.shape,
  };
}

/** What a project's case study shows: its own content if it has any, the standard one otherwise. */
export const caseStudyOf = (project: Project) =>
  bySlug[slugOf(project.title)] ?? template(project);
