"use client";

import dynamic from "next/dynamic";

/** Client-only, like the main canvas. */
const ErrorStage = dynamic(() => import("@/components/three/ErrorCanvas"), {
  ssr: false,
});

export default ErrorStage;
