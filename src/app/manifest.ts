import type { MetadataRoute } from "next";

import { identity, meta } from "@/content/copy";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: meta.manifestName,
    short_name: identity.name,
    start_url: "/",
    display: "standalone",
    background_color: "#0b0a09",
    theme_color: "#0b0a09",
    icons: [
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
