import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useRef } from "react";
import * as THREE from "three";

import { journey, seg } from "@/lib/journey";

import { FRONT_LAYER, front } from "./frontShare";
import { cinemaFade } from "./walkPose";

/** Writes depth only: the shape of whoever stands in front of the screen. */
const stencil = new THREE.MeshBasicMaterial({ colorWrite: false });

/** The copy is drawn over the finished frame, so the robots the main canvas drew are laid down again, as depth, to stay in front of it. */
function maskCrowd(gl: THREE.WebGLRenderer, camera: THREE.Camera) {
  const { scene } = front;
  if (!scene || front.carried) return;
  const { background, overrideMaterial } = scene;
  const layers = camera.layers.mask;
  const shadows = gl.shadowMap.autoUpdate;
  front.carry(true);
  camera.layers.set(FRONT_LAYER);
  scene.background = null;
  scene.overrideMaterial = stencil;
  gl.shadowMap.autoUpdate = false;
  gl.render(scene, camera);
  gl.shadowMap.autoUpdate = shadows;
  scene.overrideMaterial = overrideMaterial;
  scene.background = background;
  camera.layers.mask = layers;
  front.carry(false);
}

/**
 * Draws the screen once more, after the film grade, so the trailer shows its own colours and sharpness: no tone mapping,
 * contrast or vignette on it. Same shape and place as the graded screen under it, which it fades over once the picture is
 * open and gives way to when the walk-out starts (that screen can be blurred and walked in front of; this one cannot).
 */
export function useTruePicture(
  source: RefObject<THREE.Mesh<THREE.BufferGeometry> | null>,
  open: RefObject<number>,
  shader: THREE.Material["onBeforeCompile"]
) {
  const own = useRef<THREE.Mesh<
    THREE.BufferGeometry,
    THREE.MeshBasicMaterial
  > | null>(null);
  useEffect(() => {
    const material = new THREE.MeshBasicMaterial({
      toneMapped: false,
      transparent: true,
      depthWrite: false,
    });
    material.onBeforeCompile = shader;
    own.current = new THREE.Mesh(new THREE.BufferGeometry(), material);
    return () => {
      own.current = null;
      material.dispose();
    };
  }, [shader]);

  const { gl, camera } = useThree();
  // Called by the warm-up, behind the loader: builds both programs so the first move into Projects compiles nothing.
  const prime = (map: THREE.Texture) => {
    const copy = own.current;
    const mesh = source.current;
    if (!copy || !mesh) return;
    copy.material.map = map;
    copy.material.needsUpdate = true;
    copy.geometry = mesh.geometry;
    // Synchronous on purpose: the picture must be ready this frame, so it skips compileScene.
    gl.compile(copy, camera);
    maskCrowd(gl, camera);
  };

  // Priority 2: after the effect composer (1) has put the graded frame on the canvas.
  useFrame(({ gl, camera }) => {
    const mesh = source.current;
    const copy = own.current;
    if (!copy || !mesh?.visible) return;
    const { map } = mesh.material as THREE.MeshBasicMaterial;
    const opacity =
      seg(open.current, [0.7, 1]) *
      (1 - seg(journey.current, [1, 1.04])) *
      cinemaFade();
    if (!map || opacity <= 0) return;
    if (copy.material.map !== map) {
      copy.material.map = map;
      copy.material.needsUpdate = true;
    }
    copy.material.opacity = opacity;
    copy.geometry = mesh.geometry;
    copy.position.copy(mesh.position);
    copy.scale.copy(mesh.scale);
    const clear = gl.autoClear;
    gl.autoClear = false;
    gl.setRenderTarget(null);
    gl.clearDepth();
    maskCrowd(gl, camera);
    gl.render(copy, camera);
    gl.autoClear = clear;
  }, 2);
  return prime;
}
