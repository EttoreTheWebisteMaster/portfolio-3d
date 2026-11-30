"use client";

import { useEffect, useRef } from "react";

import { onEnter } from "@/lib/loading";

/** Held back this long after the visitor is in, so the clips never compete with the opening shot. */
const AFTER_ENTER_MS = 1500;
/** Seconds into a parked clip for its still frame. */
const STILL_AT = 1;

/** A silent looping clip. It downloads once the visitor is in (never while the loader is still bringing the scene), so it is ready before it is reached, and it plays only while it is on the screen: off-screen footage costs a decoder for nothing. */
export default function LoopVideo({
  src,
  label,
}: Readonly<{ src: string; label: string }>) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let wait = 0;
    const off = onEnter(() => {
      wait = window.setTimeout(() => {
        // Data saver fetches nothing ahead; a parked clip (reduced motion) only what one frame needs.
        const { connection } = navigator as Navigator & {
          connection?: { saveData?: boolean };
        };
        if (connection?.saveData) return;
        const parked = video.dataset.parked !== undefined;
        video.preload = parked ? "metadata" : "auto";
        // A parked clip never plays: seek past the fade-in so it shows a frame, not a blank tile.
        if (parked) video.currentTime = STILL_AT;
      }, AFTER_ENTER_MS);
    });
    const watch = new IntersectionObserver(([entry]) => {
      // Parked: reduced motion keeps the clip still.
      if (entry.isIntersecting && video.dataset.parked === undefined)
        void video.play().catch(() => {});
      else video.pause();
    });
    watch.observe(video);
    return () => {
      off();
      window.clearTimeout(wait);
      watch.disconnect();
    };
  }, []);
  return (
    <video
      ref={ref}
      src={src}
      aria-label={label}
      muted
      loop
      playsInline
      preload="none"
    />
  );
}
