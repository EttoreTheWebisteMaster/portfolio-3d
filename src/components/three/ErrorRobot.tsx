"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { MODEL_URL } from "@/lib/assets";
import { armSound } from "@/lib/sound";

import { compileScene } from "./compileScene";
import { ErrorActor, type Scene } from "./errorActor";
import withMeshopt from "./withMeshopt";

/** The robot of the 404 and crash pages, with the crash's sparks. */
export default function ErrorRobot({
  scene,
  reduced,
}: Readonly<{ scene: Scene; reduced: boolean }>) {
  const gltf = useLoader(GLTFLoader, MODEL_URL, withMeshopt);
  const actor = useMemo(
    () => new ErrorActor(gltf, scene, reduced),
    [gltf, scene, reduced]
  );
  const { gl, scene: set, camera } = useThree();
  // His shaders are built first, then the lights come up on him: he is already there, never popping in.
  useEffect(() => {
    let live = true;
    void compileScene(gl, set, camera).then(() =>
      requestAnimationFrame(() => {
        if (!live) return;
        actor.ready = true;
        document.documentElement.dataset.lit = "";
      })
    );
    return () => {
      live = false;
      delete document.documentElement.dataset.lit;
    };
  }, [gl, set, camera, actor]);
  useEffect(() => () => actor.dispose(), [actor]);
  // The 404 sits outside the loader that normally opens sound: the visitor's first gesture does it here.
  useEffect(armSound, []);
  useFrame((_, dt) => actor.step(dt));

  return (
    <>
      <primitive object={actor.root} />
      {scene === "crash" && (
        <>
          <primitive object={actor.sparks.flash} />
          <points
            geometry={actor.sparks.geometry}
            material={actor.sparks.material}
            frustumCulled={false}
          />
        </>
      )}
    </>
  );
}
