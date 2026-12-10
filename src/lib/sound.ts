/** Tiny synthesized sound effects (WebAudio): no files, no dependency. Silent until the visitor's first gesture. */
const KEY = "sound-muted";
const LEVEL_KEY = "sound-volume";
/** The level unmuted sound starts at, and the loudness 1 of the effects is tuned for. */
export const DEFAULT_VOLUME = 0.75;
/** The quietest audible level: dragging below it is the same as muting. */
export const MIN_VOLUME = 0.25;
type Kind = "pop" | "thud" | "ooh" | "step" | "chirp";

let ctx: AudioContext | null = null;
let armed = false;
let muted: boolean | null = null;
/** The last audible level (0–1): unmuting goes back to it. */
let level: number | null = null;
let master: GainNode | null = null;
const listeners = new Set<() => void>();

function stored() {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/** What counts as a gesture differs: iOS opens audio on a touch's end or a click, not on its start. The listeners stay, so a context the system suspended (a call, a locked screen) opens again at the next one. */
const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"];

/** Browsers only allow audio after a gesture: opens the context on the first one. */
export function armSound() {
  if (armed || typeof window === "undefined") return;
  armed = true;
  GESTURES.forEach(type =>
    window.addEventListener(type, unlock, { passive: true })
  );
}

function unlock() {
  ctx ??= new AudioContext();
  // A phone's silent switch mutes web audio unless the page says it is playback: this site's sound is meant to be heard.
  const session = (navigator as Navigator & { audioSession?: { type: string } })
    .audioSession;
  if (session) session.type = "playback";
  if (ctx.state !== "running") void ctx.resume();
  // His voice is ready before he first speaks (21 KB).
  loadDroid();
}

function isMuted() {
  muted ??= stored();
  return muted;
}

function storedLevel() {
  try {
    const v = Number(window.localStorage.getItem(LEVEL_KEY));
    return v >= MIN_VOLUME && v <= 1 ? v : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

/** What the speakers get, 0–1: 0 is muted. */
export function getVolume() {
  level ??= storedLevel();
  return isMuted() ? 0 : level;
}

/** Gain for sound made outside the shared output (1 at the default level). */
export const volumeGain = () => getVolume() / DEFAULT_VOLUME;

function applyVolume() {
  if (master && ctx)
    master.gain.setTargetAtTime(volumeGain(), ctx.currentTime, 0.03);
}

/** Every effect goes through one gain, so the volume key moves them all at once. */
function output(c: AudioContext) {
  if (!master) {
    master = c.createGain();
    master.gain.value = volumeGain();
    master.connect(c.destination);
  }
  return master;
}

/** The shared output once the first gesture has opened audio, for sound that lives outside this file. */
export const soundOutput = () => (ctx ? { ctx, out: output(ctx) } : null);

export function subscribeMuted(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let choice: boolean | null = null;
let passed = false;

/** Whether the visitor has picked sound or silence before: the loading page asks only the first time. */
export function hasSoundChoice() {
  if (typeof window === "undefined" || passed) return true;
  try {
    choice ??= window.localStorage.getItem(KEY) !== null;
  } catch {
    choice ??= false;
  }
  return choice;
}

function save(next: boolean) {
  muted = next;
  choice = true;
  try {
    window.localStorage.setItem(KEY, muted ? "1" : "0");
    window.localStorage.setItem(LEVEL_KEY, String(level ?? DEFAULT_VOLUME));
  } catch {
    // Storage can be blocked: the choice then lasts for this visit only.
  }
  applyVolume();
  listeners.forEach(l => l());
}

/** A click: silence, or back to the level it had before. */
export function toggleMuted() {
  level ??= storedLevel();
  save(!isMuted());
}

/** The level being dragged to (0–1). Below the minimum it is silence, but the last audible level is kept for the next unmute. Pass `persist: false` while the drag goes on, and call `saveVolume` when it ends. */
export function setVolume(v: number, persist = true) {
  const next = Math.min(Math.max(v, 0), 1);
  level ??= storedLevel();
  if (next >= MIN_VOLUME) level = next;
  muted = next < MIN_VOLUME;
  choice = true;
  applyVolume();
  if (persist) saveVolume();
  else listeners.forEach(l => l());
}

/** Writes the current mute switch and level to storage, and tells everyone. */
export function saveVolume() {
  save(isMuted());
}

/** The visitor pressed nothing: this visit is silent, but nothing is saved, so the question comes back next time. */
export function enterSilently() {
  passed = true;
  muted = true;
  listeners.forEach(l => l());
}

/** The loading page's two buttons: a click is the gesture that lets the browser play audio. */
export function chooseSound(withSound: boolean) {
  unlock();
  save(!withSound);
}

function tone(
  type: OscillatorType,
  from: number,
  to: number,
  seconds: number,
  peak: number
) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(output(ctx));
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

/**
 * A droid's word, the way Ben Burtt voiced R2-D2: a sample-and-hold LFO stepping the pitch of a self-resonating filter on an ARP 2600.
 * Here a high oscillator jumps to a new random note every few hundredths of a second, sometimes gliding into it, through a narrow
 * band that follows it, so each word is a different burst of chirps.
 */
function synthVoice(peak: number, t: number, center?: number) {
  if (!ctx) return;
  const steps = 2 + Math.floor(Math.random() * 4);
  const osc = ctx.createOscillator();
  const band = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = "square";
  band.type = "bandpass";
  band.Q.value = 9;
  let at = t;
  // A sung word starts on its note and chirps close to it, so the tune carries; a spoken one anywhere in his range.
  const pick = (lo: number, span: number) =>
    center ? center * (0.92 + Math.random() * 0.16) : lo + Math.random() * span;
  let hz = center ?? 900 + Math.random() * 1000;
  osc.frequency.setValueAtTime(hz, at);
  band.frequency.setValueAtTime(hz, at);
  for (let i = 0; i < steps; i++) {
    at += 0.025 + Math.random() * 0.035;
    hz = pick(700, 1600);
    // Most notes jump (the sample and hold), some slide, like his whistles.
    if (Math.random() < 0.35) {
      osc.frequency.exponentialRampToValueAtTime(hz, at);
      band.frequency.exponentialRampToValueAtTime(hz, at);
    } else {
      osc.frequency.setValueAtTime(hz, at);
      band.frequency.setValueAtTime(hz, at);
    }
  }
  const end = at + 0.03;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.006);
  gain.gain.setValueAtTime(peak, end - 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(band).connect(gain).connect(output(ctx));
  osc.start(t);
  osc.stop(end + 0.05);
}

let droid: AudioBuffer | null = null;
let fetching = false;

/** A scrap of the droid clip at `rate` times its own speed, ring-modulated (the clip multiplied by a low sine, the classic robot-voice trick) so it turns metallic. Nothing until the clip has loaded. */
export function droidBurst(t: number, seconds: number, rate: number) {
  if (!ctx || !droid) return;
  const ring = ctx.createGain();
  ring.gain.value = 0;
  const carrier = ctx.createOscillator();
  carrier.frequency.value = 50 + Math.random() * 30;
  carrier.connect(ring.gain);
  const src = ctx.createBufferSource();
  src.buffer = droid;
  src.playbackRate.value = rate;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.53, t + 0.008);
  gain.gain.setValueAtTime(0.53, t + seconds - 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(ring).connect(gain).connect(output(ctx));
  src.start(t, Math.random() * Math.max(droid.duration - 0.3, 0));
  src.stop(t + seconds + 0.02);
  carrier.start(t);
  carrier.stop(t + seconds + 0.02);
}

/** Starts loading the droid clip, once: until it lands (or if it cannot) his voice is synth only. */
function loadDroid() {
  if (!ctx || droid || fetching) return;
  fetching = true;
  const c = ctx;
  void fetch("/sounds/droid.m4a")
    .then(r => r.arrayBuffer())
    .then(b => c.decodeAudioData(b))
    .then(b => (droid = b))
    .catch(() => {});
}

/** The speed the clip plays at for a sung note of this pitch: his talking range sits around it. */
const CLIP_HZ = 1500;

/**
 * One word in his voice, about 60% robot and 40% the droid clip (Burtt mixed his R2-D2 50/50 synth and voice): the synthesized chirps on top,
 * under them a random scrap of the clip, ring-modulated so it turns metallic. Spoken now at a random pitch, or sung at `t` around the note `hz`.
 */
export function voice(t?: number, hz?: number) {
  if (!ctx) return;
  loadDroid();
  const at = t ?? ctx.currentTime;
  synthVoice(0.26, at, hz);
  droidBurst(
    at,
    0.07 + Math.random() * 0.1,
    hz ? hz / CLIP_HZ : 0.8 + Math.random() * 0.35
  );
}

/** A shrugging "welp" in his voice, spread over `seconds`: a few gibberish words that rise, then sag. Nothing while muted. */
export function welp(seconds: number) {
  if (!ctx || ctx.state !== "running" || isMuted()) return;
  const notes = [1250, 1650, 1400, 1000, 780];
  notes.forEach((hz, i) =>
    voice(ctx!.currentTime + (i * seconds) / notes.length, hz)
  );
}

export function play(kind: Kind) {
  if (!ctx || ctx.state !== "running" || isMuted()) return;
  if (kind === "pop") tone("sine", 620, 240, 0.09, 0.1);
  else if (kind === "thud") {
    tone("sine", 140, 40, 0.22, 0.25);
    tone("triangle", 90, 35, 0.12, 0.12);
  } else if (kind === "step") {
    // A soft metallic footfall: a short ring over a low tap.
    tone("triangle", 1100, 520, 0.05, 0.02);
    tone("sine", 150, 70, 0.08, 0.05);
  } else if (kind === "chirp") voice();
  else {
    tone("sine", 330, 420, 0.5, 0.04);
    tone("sine", 495, 630, 0.5, 0.02);
  }
}
