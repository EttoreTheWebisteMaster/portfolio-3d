import { caseState } from "@/lib/caseMotion";
import { gsap } from "@/lib/gsap";
import { journey, seg } from "@/lib/journey";
import { view } from "@/lib/projects";
import { armSound, getVolume, soundOutput, volumeGain } from "@/lib/sound";

/** The music's level, where a trailer plays at 1. */
const LEVEL = 0.5;
/** The crossfade's time constant in seconds: about 1.4 s to settle. */
const TAU = 0.45;
/** Pages away from Projects at which the trailer has handed the sound over to the music completely. */
const REACH = 0.35;

let started = false;

/**
 * The background music, crossfaded with the Projects trailer: the film has the sound while it rolls on the screen, and the music
 * comes back as the visitor scrolls away, opens a case study, or the trailer ends. The site's volume moves both.
 */
export function startAmbience() {
  if (started) return;
  started = true;
  armSound();
  const music = new Audio("/sounds/neo-nebula.m4a");
  music.loop = true;
  let gain: GainNode | null = null;
  let waiting = false;
  /** How much of the mix the trailer has, 0–1. */
  let film = 0;

  gsap.ticker.add((_time, dt) => {
    const video = view.video;
    const rolling =
      video && !video.paused && !video.ended && !video.muted && !caseState.open;
    const target = rolling
      ? 1 - seg(Math.abs(journey.current - 1), [0, REACH])
      : 0;
    film += (target - film) * (1 - Math.exp(-dt / 1000 / TAU));
    if (video) video.volume = Math.min(volumeGain(), 1) * film;

    // Sound opens on the visitor's first gesture: until then the music waits.
    const sound = soundOutput();
    if (!sound || music.error) return;
    if (!gain) {
      gain = sound.ctx.createGain();
      sound.ctx
        .createMediaElementSource(music)
        .connect(gain)
        .connect(sound.out);
    }
    gain.gain.value = LEVEL * (1 - film);
    if (getVolume() === 0) {
      if (!music.paused) music.pause();
    } else if (music.paused && !waiting) {
      waiting = true;
      void music
        .play()
        .catch(() => {})
        .finally(() => (waiting = false));
    }
  });
}
