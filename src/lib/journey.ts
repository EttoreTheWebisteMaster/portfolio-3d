/** One position for the whole site, shared by the DOM layer and the 3D rig. */
export type Progress = { current: number };

/** Page position as a float page index: 0 on Home, 1 on Projects, 0.5 halfway between. Written by the page snapper. */
export const journey: Progress = { current: 0 };

/** Which way the journey last moved: 1 towards Contact, -1 back towards Home. Actors face the way they travel. */
export const heading = { dir: 1 };

/** Fired on `window` when a skipped page has just been cut to (`detail` is its index): its text plays its entrance again, like on the first visit. */
export const CUT_EVENT = "journey:cut";

/** The timecode scrubber: while `on`, the visitor drags the whole site by hand and the page snapper steps aside. PageSnap fills `start` and `end`. */
export const scrub = { on: false, start: () => {}, end: () => {} };

/** A text field has the phone's keyboard open: the page stays on its page (the browser's own scroll to the field is undone) and the field's page lifts itself clear of the keyboard. */
export const typing = { on: false };

/** What the 3D canvas has really drawn: the journey position of its latest frame, and how many frames it has drawn. Written by the canvas's driver. */
export const drawn = { pos: 0, frames: 0 };

/**
 * Calls `done` once `ready(journey position)` holds and the canvas has drawn two frames at that position (so the page is on the screen, not just in the DOM),
 * or after two seconds whatever happens. A phone that stalls on a new scene keeps its cover up through the stall. Returns the cancel.
 */
export function whenDrawn(ready: (pos: number) => boolean, done: () => void) {
  const began = performance.now();
  let raf = 0;
  let since = -1;
  const step = () => {
    const caughtUp =
      ready(journey.current) && Math.abs(drawn.pos - journey.current) < 0.005;
    if (!caughtUp) since = -1;
    else if (since < 0) since = drawn.frames;
    else if (drawn.frames - since >= 2) return done();
    if (performance.now() - began > 2000) return done();
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

export function setJourney(p: number) {
  if (Math.abs(p - journey.current) > 1e-4)
    heading.dir = p > journey.current ? 1 : -1;
  journey.current = p;
}

/** Mirrors the journey into `target`, clamped to the Home → Projects range the 3D rig uses. */
export function syncRig(target: Progress) {
  target.current = clamp01(journey.current);
}

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/** Position of p inside a [from, to] beat, 0–1. */
export const seg = (p: number, [from, to]: readonly [number, number]) =>
  clamp01((p - from) / (to - from));

/** Smootherstep: zero velocity and acceleration at both ends. Used for fades, never for travel. */
export const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Seconds the Home → Projects hop takes. */
export const TRANSITION_SECONDS = 3.2;

/** Journey position where About cuts to Contact: the instant everything is black. About's half of that hop lies before it, Contact's after. */
export const CUT_AT = 2.42;
/** Seconds each half of the About ↔ Contact hop takes. Contact's is the quicker: the room lights and settles fast. */
const ABOUT_HALF = 1.34;
const CONTACT_HALF = 1.1;

/** Seconds each hop between neighbouring pages takes: Home → Projects, Projects → About, About → Contact. */
const HOP_SECONDS = [
  TRANSITION_SECONDS,
  TRANSITION_SECONDS,
  ABOUT_HALF + CONTACT_HALF,
] as const;

/** Seconds a change from page `from` to page `to` takes: the hops it crosses, added up. */
export function travelSeconds(from: number, to: number) {
  let seconds = 0;
  for (let i = Math.min(from, to); i < Math.max(from, to); i++)
    seconds += HOP_SECONDS[i] ?? HOP_SECONDS[0];
  return seconds;
}

/**
 * Travel curve of a page change: a ramp up, a long stretch at one constant speed, a ramp down.
 * No slow start, no rushed finish.
 */
export function cruise(t: number, ramp = 0.1, tail = ramp) {
  const v = 1 / (1 - ramp / 2 - tail / 2);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < ramp) return (v * t * t) / (2 * ramp);
  if (t > 1 - tail) return 1 - (v * (1 - t) * (1 - t)) / (2 * tail);
  return v * (t - ramp / 2);
}

/** A hop leaves at once (a click must never meet a standing page) and settles gently. */
const hop = (t: number) => cruise(t, 0.03, 0.1);

/** The travel curve of a hop between neighbouring pages. About ↔ Contact runs each half at its own constant speed (the change is hidden in the black of the cut); every other hop is one steady cruise. */
export function hopEase(from: number, to: number) {
  if (Math.min(from, to) !== 2 || Math.max(from, to) !== 3) return hop;
  const total = ABOUT_HALF + CONTACT_HALF;
  // Share of the way covered in the first half of the time, and the share of the time that half takes.
  const [way, time] =
    to > from
      ? [CUT_AT - 2, ABOUT_HALF / total]
      : [3 - CUT_AT, CONTACT_HALF / total];
  return (t: number) => {
    const c = hop(t);
    return c < time
      ? (way * c) / time
      : way + ((1 - way) * (c - time)) / (1 - time);
  };
}

/**
 * Home → Projects as beats of one 0–1 travel. They overlap on purpose so something is always moving
 * and one light is always rising while another falls.
 */
export const BEAT = {
  /** The camera pushes in, arcs round his shoulder, then cranes up and back over his head. */
  crane: [0, 1],
  /** He winds up, then turns to face the screen. */
  turn: [0.03, 0.5],
  /** Eyes leave the robot and settle on the screen. */
  look: [0.3, 1],
  /** Focus racks from the robot to the screen. */
  rack: [0.35, 1],
  /** The hero key, beam and dust hand over to the cinema. */
  key: [0.1, 0.8],
  /** The cinema's own light (fill and screen) comes up while the key goes down. */
  cinema: [0.05, 0.7],
  /** The room surfaces out of the dark: the floor stays masked in backdrop black until the hero key has handed over. */
  floor: [0.25, 0.7],
  reveal: [0.04, 0.5],
  /** The screen draws as a line, then opens into the picture. */
  line: [0.4, 0.52],
  picture: [0.48, 0.85],
  /** The crowd comes in from the sides and settles. */
  walk: [0.22, 0.95],
} as const;

/** Hero key light: 1 at the top of Home, 0 once the cinema has taken over. */
export const heroLight = (p: number) => 1 - ease(seg(p, BEAT.key));

/** Cinema light: 0 on Home, 1 on Projects. */
export const cinemaLight = (p: number) => ease(seg(p, BEAT.cinema));

/** Where the camera ends, level, in the middle rows. */
export const CAM_END = [0, 6, 7] as const;
export const SCREEN_DIST = 22;
/** Lens the camera settles on at the screen, in degrees. The screen frame is sized with it. */
export const SCREEN_FOV = 32;
/** His head, the first thing in focus. */
export const HEAD = [0, 1.8, 0] as const;

/** Opening shot after Enter, in seconds: the camera drops from high above onto the hero close-up while the key light rises. */
export const INTRO = {
  total: 3,
  /** The key light starts to rise. */
  slam: 0.65,
  fly: 3,
  /** The title starts decoding as he comes into the light. */
  text: 0.6,
} as const;

/** 0 before Enter, 1 once the opening shot has played. Tweened once by the canvas. */
export const intro: Progress = { current: 0 };

const introTime = () => intro.current * INTRO.total;
const soft = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/** Camera travel of the opening shot, 0–1: a short ramp up, constant speed, then a long, gentle slow-motion landing on the close-up. */
export function introFly() {
  const t = clamp01(introTime() / INTRO.fly);
  const up = 0.08;
  const down = 0.4;
  const v = 1 / (1 - up / 2 - down / 2);
  if (t < up) return (v * t * t) / (2 * up);
  if (t > 1 - down) return 1 - (v * (1 - t) * (1 - t)) / (2 * down);
  return v * (t - up / 2);
}

/** 0 → 1 across the shot: the aim comes up from the whole robot to the hero framing. */
export const introSettle = () =>
  soft((introTime() - 0.1) / (INTRO.total - 0.1));

/** 0 → 1 as the key light rises, `delay` seconds after it starts. */
export const introKey = (delay = 0) =>
  soft((introTime() - INTRO.slam - delay) / 1.2);

/** 0 → 1 as the cold rim traces the silhouette out of the dark. */
export const introRim = () => soft(introTime() / 0.9);

/** A gentle swell of glow as the key peaks, never a flash. Feeds the key and the bloom. */
export function introFlash() {
  return 0.25 * Math.sin(Math.PI * clamp01((introTime() - INTRO.slam) / 1.8));
}

/** Publishes the position to CSS (`--pos` raw, `--p` Home→Projects 0–1) so the DOM layer moves with the 3D one. */
let published = "";
export function publish(pos: number) {
  const raw = pos.toFixed(4);
  // Only a change touches the document: a style write every frame restyles the whole page.
  if (raw === published) return;
  published = raw;
  const style = document.documentElement.style;
  style.setProperty("--pos", raw);
  style.setProperty("--p", clamp01(pos).toFixed(4));
}
