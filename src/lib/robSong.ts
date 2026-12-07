import { droidBurst, getVolume, soundOutput, voice } from "@/lib/sound";

/** Hz of each note and its length in beats: a short, cheerful tune. */
const TUNE: ReadonlyArray<readonly [number, number]> = [
  [330, 1],
  [330, 1],
  [392, 1],
  [440, 1],
  [392, 1],
  [330, 1],
  [294, 1],
  [262, 2],
  [294, 1],
  [330, 1],
  [392, 1],
  [330, 1],
  [262, 2],
  [330, 3],
];
const BEAT = 0.2;
/** His chirps sit an octave above the tune's staff, where his voice lives. */
const REGISTER = 2;
/** The pitch the droid clip is taken to be at: a note plays it faster or slower by its distance from here. */
const CLIP_HZ = 300;

/**
 * One sung note in the voice he talks with (see `voice` in sound): a square wave jumping into the note through a narrow band that follows it,
 * and a scrap of the droid clip pitched to the note and ring-modulated, so it turns metallic. Synth only until the clip has loaded.
 */
function note(
  ctx: AudioContext,
  out: AudioNode,
  hz: number,
  at: number,
  seconds: number
) {
  const end = at + seconds;
  const pitch = hz * REGISTER;
  const osc = ctx.createOscillator();
  const band = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = "square";
  band.type = "bandpass";
  band.Q.value = 9;
  // Each note slides up into its pitch, like one of his whistles.
  [osc.frequency, band.frequency].forEach(f => {
    f.setValueAtTime(pitch * 0.8, at);
    f.exponentialRampToValueAtTime(pitch, at + 0.04);
  });
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.26, at + 0.008);
  gain.gain.setValueAtTime(0.26, end - 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(band).connect(gain).connect(out);
  osc.start(at);
  osc.stop(end + 0.05);

  droidBurst(at, seconds, hz / CLIP_HZ);
}

/** He sings a few bars as he dances, in his own voice, with one of his About words on every other note and each held one. Silent when the sound is off. */
export function sing() {
  const sound = soundOutput();
  if (!sound || sound.ctx.state !== "running" || getVolume() === 0) return;
  let at = sound.ctx.currentTime + 0.05;
  TUNE.forEach(([hz, beats], i) => {
    const seconds = beats * BEAT;
    note(sound.ctx, sound.out, hz, at, seconds * 0.92);
    // An octave above the note, where his talking voice lives; it also starts loading the droid clip.
    if (beats > 1 || i % 2 === 0) voice(at, hz * REGISTER * 2);
    at += seconds;
  });
}
