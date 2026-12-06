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
  let retryAt = 0;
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
    if (!route() || !gain || music.error) return;
    gain.gain.value = LEVEL * (1 - film);
    if (getVolume() === 0) {
      if (!music.paused) music.pause();
    } else if (music.paused) start();
  });

  /** Wires the music through the shared output (once the first gesture has opened it), so it never plays unrouted and at full level. */
  function route() {
    const sound = soundOutput();
    if (sound && !gain) {
      gain = sound.ctx.createGain();
      sound.ctx
        .createMediaElementSource(music)
        .connect(gain)
        .connect(sound.out);
    }
    return sound;
  }

  /** Plays the music. A phone allows it only from inside a gesture, so the gestures try it too; the frame loop retries now and then. */
  function start() {
    if (waiting || performance.now() < retryAt || getVolume() === 0) return;
    if (!route()) return;
    waiting = true;
    void music
      .play()
      .catch(() => (retryAt = performance.now() + 1000))
      .finally(() => (waiting = false));
  }
  ["pointerup", "touchend", "click"].forEach(type =>
    window.addEventListener(type, () => ((retryAt = 0), start()), {
      passive: true,
    })
  );
}
