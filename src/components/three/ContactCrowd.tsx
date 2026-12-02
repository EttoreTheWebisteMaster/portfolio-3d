"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import withMeshopt from "./withMeshopt";
import { compileScene } from "./compileScene";
import Crowd, { stage } from "./contactRobots";
import { onContact } from "./contactShot";

/** The walking robots. The pool lives in contactRobots.ts; this only steps it while the camera is on Contact. */
export default function ContactCrowd({ url }: Readonly<{ url: string }>) {
  const gltf = useLoader(GLTFLoader, url, withMeshopt);
  const crowd = useMemo(() => new Crowd(gltf), [gltf]);
  const reduced = useRef(false);
  const { gl, scene, camera } = useThree();
  // Draw the pool once, shown, so its shaders are compiled before the first walker instead of at it.
  useEffect(() => {
    stage.crowd = crowd;
    stage.near = crowd.group.parent;
    return () => {
      stage.crowd = null;
      stage.near = null;
    };
  }, [crowd]);
  useEffect(() => {
    void crowd.prime(() => compileScene(gl, scene, camera));
  }, [crowd, gl, scene, camera]);
  useEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  }, []);
  useFrame(({ size }, dt) => {
    if (!onContact()) {
      crowd.leave();
      return;
    }
    crowd.step(dt, size.width, size.height, reduced.current);
  });
  return <primitive object={crowd.group} />;
}
