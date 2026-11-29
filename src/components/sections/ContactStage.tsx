"use client";

import dynamic from "next/dynamic";

/** Client-only, like the main canvas. */
const ContactFront = dynamic(() => import("@/components/three/ContactFront"), {
  ssr: false,
});

/** Mounted after the Contact page so it draws over it. It is built with the site, behind the loader, and draws nothing until the camera is on Contact: building it on the way there would stall the move. */
export default function ContactStage() {
  return <ContactFront />;
}
