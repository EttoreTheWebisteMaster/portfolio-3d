"use client";

import { useEffect, useRef } from "react";

import { onEnter } from "@/lib/loading";

/** Held back this long after the visitor is in, so the clips never compete with the opening shot. */
const AFTER_ENTER_MS = 1500;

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
        // Data saver and parked clips (reduced motion) fetch nothing ahead of being played.
        const { connection } = navigator as Navigator & {
          connection?: { saveData?: boolean };
        };
        if (!connection?.saveData && video.dataset.parked === undefined)
          video.preload = "auto";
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
