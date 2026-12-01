"use client";

import { useLayoutEffect, useRef } from "react";

import { caseState, LAND, whenLanded } from "@/lib/caseMotion";
import { gsap } from "@/lib/gsap";
import { onEnter } from "@/lib/loading";
import { view } from "@/lib/projects";
import { volumeGain } from "@/lib/sound";

/** The sound the Projects trailer was playing fades out over this many seconds, starting when the copy comes in. */
const FADE = 1.4;

/**
 * The case study's backdrop. Opened from the programme it is the programme's own video element, moved here for as long as
 * the case study is up: one film, so there is no seek, no second picture and no cut in the sound. Opened any other way
 * (a link, the next project) it plays its own.
 */
export default function TrailerVideo({
  src,
  label,
}: Readonly<{ src: string; label: string }>) {
  const host = useRef<HTMLDivElement>(null);
  // A layout effect: the video must be in place before the case study's motion looks for it.
  useLayoutEffect(() => {
    const shared =
      caseState.programme && view.video?.src.endsWith(src) ? view.video : null;
    const video = shared ?? document.createElement("video");
    const looped = video.loop;
    // Opened on a finished trailer, it stays on that last frame: looping it would start it over.
    video.loop = !video.ended;
    video.playsInline = true;
    video.setAttribute("aria-label", label);
    if (shared) caseState.film = true;
    else video.muted = true;
    // Unseen until it has a picture: it comes up out of the black, never over a stand-in image.
    const arrived = () => delete video.dataset.pending;
    if (video.readyState < 2) {
      video.dataset.pending = "";
      video.addEventListener("playing", arrived, { once: true });
    }
    host.current?.append(video);

    // Parked (swapped for its still, or reduced motion) or finished on Projects: it stays on its frame.
    const play = () => {
      if (video.paused && !video.ended && video.dataset.parked === undefined)
        void video.play().catch(() => {});
    };
    let landed = false;
    // Its own film is fetched once the visitor is in, never while the loader is still bringing the scene.
    const offEnter = onEnter(() => {
      if (!video.getAttribute("src")) video.src = src;
      if (landed) play();
    });

    // The copy comes in `LAND` seconds after the landing: that is when the sound starts to drop.
    let fade: gsap.core.Tween | null = null;
    const stopWait = whenLanded(() => {
      landed = true;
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
      fade?.kill();
      stopWait();
      video.removeEventListener("playing", arrived);
      arrived();
      video.remove();
      if (!shared) {
        video.pause();
        video.removeAttribute("src");
        video.load();
        return;
      }
      // Handed back to the programme, which rolls it on from this frame at the page's volume.
      delete video.dataset.parked;
      video.removeAttribute("aria-label");
      video.loop = looped;
      const level = Math.min(volumeGain(), 1);
      video.volume = level;
      video.muted = level === 0;
      caseState.film = false;
    };
  }, [src, label]);
  return <div ref={host} className="contents" />;
}
