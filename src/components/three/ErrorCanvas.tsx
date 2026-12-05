"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import type { Scene } from "./errorActor";
import ErrorRobot from "./ErrorRobot";
import { frame } from "./errorShot";
import { FLOOR_Y } from "./HeroLight";

const FOV = 24;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
/** The robot's height, in set units. */
const ROBOT = 4.6;
/**
 * One wide shot for both scenes: his whole body standing in an empty room, floor around his feet.
 * `pad` is the floor showing under him (share of the frame), `wide`/`tall` how much of the frame's height
 * he fills in landscape (beside the copy) and portrait (under it).
 */
const SHOT = { pad: 0.14, wide: 0.46, tall: 0.34 };
/** In landscape he stands a little right of the room's centre line on screen, clear of the copy on the left: this share of the half-width. */
const RIGHT = 0.22;

/** Frames the set to the screen each frame (and shakes it once when he lands). The lights never move with it. */
function Rig() {
  const camera = useThree(s => s.camera);
  useFrame(({ size }, dt) => {
    const { pad, wide, tall } = SHOT;
    const aspect = size.width / size.height;
    const h = ROBOT / (aspect >= 1 ? wide : tall);
    const dist = h / (2 * TAN);
    const cy = FLOOR_Y - pad * h + h / 2;
    const halfW = (h / 2) * aspect;
    const cx = aspect >= 1 ? -halfW * RIGHT : 0;
    frame.cx = cx;
    frame.dist = dist;
    frame.spread = TAN * aspect;
    frame.top = cy + h / 2;
    // One hard jolt that dies away fast: a sine under an exponential.
    frame.shake = Math.max(0, frame.shake - dt * 2.2);
    const jolt = 0.12 * frame.shake ** 3 * Math.sin(frame.shake * 40);
    camera.position.set(cx, cy + jolt, dist);
    camera.lookAt(cx, cy + jolt, 0);
  }, -1);
  return null;
}

/** A soft studio baked into a reflection map, so his metals have something to show. */
function Studio() {
  const gl = useThree(s => s.gl);
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const map = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return map;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  return <primitive object={env} attach="environment" />;
}

/** If the robot cannot load, the page stays plain text: never a second crash on the crash page. */
class Quiet extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    // No robot to light: lift the dark off the set anyway.
    document.documentElement.dataset.lit = "";
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The 404 and crash set: a front-lit robot on a dark floor that only shows his shadow. */
export default function ErrorCanvas({ scene }: Readonly<{ scene: Scene }>) {
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  return (
    <Quiet>
      <Canvas
        dpr={[1, 1.75]}
        shadows="percentage"
        frameloop={reduced ? "demand" : "always"}
        camera={{ fov: FOV, near: 0.1, far: 120 }}
        scene={{ environmentIntensity: 0.45 }}
        gl={{ alpha: true, powerPreference: "high-performance" }}
        fallback={null}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.1;
        }}
      >
        <Rig />
        <Studio />
        <ambientLight color="#9fb4b8" intensity={0.35} />
        <spotLight
          position={[-5, 9, 10]}
          intensity={420}
          angle={0.55}
          penumbra={1}
          decay={2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight
          position={[7, 3, 8]}
          color="#9fb4b8"
          intensity={60}
          decay={2}
        />
        <directionalLight
          position={[4, 7, -8]}
          color="#b4dbe6"
          intensity={1.6}
        />
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, FLOOR_Y, 0]}
          receiveShadow
        >
          <planeGeometry args={[60, 60]} />
          <shadowMaterial opacity={0.5} />
        </mesh>
        <Suspense fallback={null}>
          <ErrorRobot scene={scene} reduced={reduced} />
        </Suspense>
      </Canvas>
    </Quiet>
  );
}
