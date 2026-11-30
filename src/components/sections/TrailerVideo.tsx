"use client";

import { useEffect, useRef } from "react";

import { caseState, LAND, whenLanded } from "@/lib/caseMotion";
import { gsap } from "@/lib/gsap";
import { onEnter } from "@/lib/loading";
import { view } from "@/lib/projects";
import { volumeGain } from "@/lib/sound";

/** The sound the Projects trailer was playing is carried over and fades out over this many seconds, starting when the copy comes in. */
const FADE = 1.4;

/** The case study's backdrop: the Projects trailer carrying on. It is a transition element, never a player: it takes the sound over from the programme's trailer and lets it fade as the text arrives. */
export default function TrailerVideo({
  src,
  poster,
  label,
}: Readonly<{ src: string; poster?: string; label: string }>) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    // The programme's trailer stopped here when the dive began: this one carries on from the same frame.
    // Another project's film (one case study linking to the next) hands over nothing.
    const programme = () =>
      view.video?.src.endsWith(src) ? view.video.currentTime : undefined;
    const from = programme() ?? 0;
    if (from > 0) {
      const seek = () => {
        video.currentTime = from;
      };
      if (video.readyState >= 1) seek();
      else video.addEventListener("loadedmetadata", seek, { once: true });
    }
    // Under the dive it waits on the frame the programme's trailer stopped at, and rolls the moment the case study lands.
    // Parked (swapped for its still, or reduced motion): it stays stopped.
    const play = () => {
      if (video.paused && video.dataset.parked === undefined) {
        const at = programme() ?? 0;
        if (at > 0) video.currentTime = at;
        void video.play().catch(() => {});
      }
    };
    if (caseState.diving) video.pause();
    let landed = false;
    // The film is fetched once the visitor is in, never while the loader is still bringing the scene (opened from Projects, it is already cached). No `autoPlay`: a source set late would restart a parked film.
    const offEnter = onEnter(() => {
      if (!video.getAttribute("src")) video.src = src;
      if (landed) play();
    });

    // The sound does not stop with the programme's trailer: this one takes it up at the same moment and the same level, so nothing cuts.
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let fade: gsap.core.Tween | null = null;
    const handOver = () => {
      if (!caseState.held || !caseState.programme) return;
      gsap.ticker.remove(handOver);
      // Too late to take the sound up: the case study has already landed.
      if (landed) return;
      const level = Math.min(volumeGain(), 1);
      if (level === 0 || video.dataset.parked !== undefined) return;
      video.currentTime = programme() ?? video.currentTime;
      video.volume = level;
      video.muted = false;
      void video.play().catch(() => {
        video.muted = true;
      });
    };
    if (!reduced && caseState.diving) gsap.ticker.add(handOver);

    // The copy comes in `LAND` seconds after the landing: that is when the sound starts to drop.
    const stopWait = whenLanded(() => {
      landed = true;
      gsap.ticker.remove(handOver);
      play();
      if (video.muted) return;
      fade = gsap.to(video, {
        volume: 0,
        duration: FADE,
        delay: LAND,
        ease: "sine.inOut",
        onComplete: () => {
          video.muted = true;
        },
      });
    });
    return () => {
      offEnter();
      gsap.ticker.remove(handOver);
      fade?.kill();
      stopWait();
    };
  }, [poster, src]);
  return (
    <video
      ref={ref}
      poster={poster}
      muted
      loop
      playsInline
      aria-label={label}
    />
  );
}
