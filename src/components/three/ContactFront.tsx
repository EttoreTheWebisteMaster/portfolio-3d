"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useRef } from "react";
import * as THREE from "three";

import { useLoading } from "@/lib/loading";

import { exposure } from "./aboutShot";
import ContactScene from "./ContactScene";
import { stage } from "./contactRobots";
import { warm } from "./Warmup";
import { contactCamera, onContact } from "./contactShot";

/** Follows the main canvas's Contact camera, then draws only while the camera is on Contact. No lens blur here: on a transparent canvas it smears the empty black into every robot's edge. */
function Follow({
  shown,
}: Readonly<{ shown: RefObject<HTMLDivElement | null> }>) {
  // Frames still to draw for the warm-up, and who is waiting for them.
  const warming = useRef<{ left: number; done: () => void } | null>(null);
  useEffect(() => {
    // The loader's warm-up asks for one draw of the whole set, so no shader is built on the way to Contact.
    stage.warmFront = () =>
      new Promise<void>(done => {
        warm.on = true;
        warm.front = true;
        warming.current = { left: 2, done };
      });
    return () => {
      stage.warmFront = null;
    };
  }, []);
  useFrame(({ camera }) => {
    if (onContact() && camera instanceof THREE.PerspectiveCamera)
      contactCamera(camera, performance.now() / 1000);
  });
  // A render at priority 1 replaces the automatic one.
  useFrame(({ gl, scene, camera }) => {
    // The same exposure as the set behind, so the robots darken with the room.
    gl.toneMappingExposure = exposure(1.1);
    const on = onContact();
    const el = shown.current;
    if (el && el.getAttribute("data-on") !== String(on))
      el.setAttribute("data-on", String(on));
    const warmUp = warming.current;
    if (warmUp && stage.crowd) {
      if (stage.near) stage.crowd.lend(stage.near, true);
      gl.render(scene, camera);
      stage.crowd.restore();
      if (--warmUp.left <= 0) {
        warming.current = null;
        warm.on = false;
        warm.front = false;
        warmUp.done();
      }
      return;
    }
    if (!on) return;
    // This canvas draws the near half of the pool.
    if (stage.near) stage.crowd?.lend(stage.near, true);
    gl.render(scene, camera);
    stage.crowd?.restore();
  }, 1);
  return null;
}

/** The Contact robots, on a transparent canvas above the page copy: same camera, lamp and exposure as the set behind, nothing else. */
export default function ContactFront() {
  const { modelUrl } = useLoading();
  const shown = useRef<HTMLDivElement>(null);
  return (
    <div ref={shown} aria-hidden data-on="false" className="contact-front">
      <Canvas
        dpr={[1, 1.25]}
        camera={{ fov: 28, position: [-200, 0.7, 7.4], near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Follow shown={shown} />
        <ContactScene url={modelUrl} front />
      </Canvas>
    </div>
  );
}
