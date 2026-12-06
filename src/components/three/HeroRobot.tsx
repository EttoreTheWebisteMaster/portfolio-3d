"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { asking, greet } from "@/lib/interview";
import { getLoading } from "@/lib/loading";
import { sing } from "@/lib/robSong";
import { play } from "@/lib/sound";
import { pointer, target as cursor } from "@/lib/pointer";
import {
  BEAT,
  ease,
  heading,
  intro,
  journey,
  type Progress,
  seg,
} from "@/lib/journey";

import withMeshopt from "./withMeshopt";
import { gesture, makeGestures, undoGestures } from "./talkGestures";
import { rimLit } from "./crowdLight";
import { FLOOR_Y } from "./HeroLight";
import {
  driveMoves,
  makeCoats,
  makeMoves,
  type Moves,
  paintCoats,
  resetMoves,
  rimCoats,
} from "./robotShot";
import {
  daylight,
  eye,
  type Pose,
  STRIDE,
  walkPose,
  newPose,
  ZOOM,
} from "./walkPose";
import {
  type Bounds,
  type Mood,
  REST,
  cursorOnRobot,
  robotBounds,
  setBrows,
  stepMood,
  turnHead,
} from "./robotLook";

/** ROB-092: matte paint with a lacquer sheen (design system palette). */
export const PALETTE: Record<
  string,
  { color: string; metalness: number; roughness: number; clearcoat: number }
> = {
  Main: { color: "#F29A26", metalness: 0.22, roughness: 0.4, clearcoat: 0.5 },
  Grey: { color: "#BDB9AE", metalness: 0.35, roughness: 0.36, clearcoat: 0.3 },
  Black: { color: "#3D3D3D", metalness: 0.15, roughness: 0.28, clearcoat: 0.6 },
};

/** His metals, for the hero only (the crowd keeps the paint palette). */
const STEEL: Record<
  string,
  { color: string; metalness: number; roughness: number }
> = {
  Main: { color: "#F2B03A", metalness: 0.75, roughness: 0.45 },
  Grey: { color: "#C9CED3", metalness: 0.7, roughness: 0.52 },
  Black: { color: "#4a4d54", metalness: 0.85, roughness: 0.4 },
};

/** His polished metal: gold for the yellow parts, steel for the grey, gunmetal for the dark. The studio around him gives it something to reflect. */
export function steel(name: string, flatShading: boolean) {
  const p = PALETTE[name];
  return new THREE.MeshPhysicalMaterial({
    name,
    color: STEEL[name]?.color ?? p.color,
    metalness: STEEL[name]?.metalness ?? p.metalness,
    roughness: STEEL[name]?.roughness ?? p.roughness,
    clearcoat: 0.15,
    clearcoatRoughness: 0.3,
    flatShading,
    envMapIntensity: 0.9,
  });
}

/** The point between his eyes, in the head bone's own space (on the visor's centre line): the push-in ends dead centre on it. */
const EYE = { x: 0, y: 0.0064, z: 0.0075 };

/** "Hello" in his droid talk: when each chirp lands, in seconds into the wave. */
const HELLO = [0.35, 0.55, 1.05, 1.3];

export default function HeroRobot({
  progress,
  url,
}: Readonly<{ progress: Progress; url: string }>) {
  const gltf = useLoader(GLTFLoader, url, withMeshopt);
  const turn = useRef<THREE.Group>(null);
  const mixer = useMemo(() => new THREE.AnimationMixer(gltf.scene), [gltf]);

  useEffect(() => {
    const made = new Map<string, THREE.MeshPhysicalMaterial>();
    gltf.scene.traverse(obj => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      // He casts his shadow on the floor but never on himself: self-shadowing turns his flat faces to black on some GPUs.
      obj.receiveShadow = false;
      const old = obj.material;
      if (!(old instanceof THREE.MeshStandardMaterial) || !PALETTE[old.name])
        return;
      let mat = made.get(old.name);
      if (!mat) {
        mat = steel(old.name, old.flatShading);
        rimLit(mat);
        made.set(old.name, mat);
      }
      obj.material = mat;
    });
    coats.current = makeCoats(made);
    const idle = THREE.AnimationClip.findByName(gltf.animations, "Idle");
    if (idle) mixer.clipAction(idle).play();
    // Sitting and Walking are scrubbed by hand (the shot's distance and progress), never advanced by the clock.
    moves.current = makeMoves(mixer, gltf.animations);
    mixer.update(0);
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    return () => {
      mixer.stopAllAction();
    };
  }, [gltf, mixer]);

  const coats = useRef<ReturnType<typeof makeCoats>>([]);
  const moves = useRef<Moves | null>(null);
  const pose = useRef<Pose>(newPose());
  const arrived = useRef(false);
  const steps = useRef(0);
  const live = useRef(false);
  const matte = useRef(-1);
  const head = useMemo(() => gltf.scene.getObjectByName("Head"), [gltf]);
  // The face meshes that carry his expressions (Angry / Surprised / Sad).
  const faces = useMemo(() => {
    const out: THREE.Mesh[] = [];
    gltf.scene.traverse(obj => {
      if (
        obj instanceof THREE.Mesh &&
        obj.morphTargetDictionary?.Surprised !== undefined
      )
        out.push(obj);
    });
    return out;
  }, [gltf]);
  const reduced = useRef(false);
  const look = useRef(0);
  /** How much he is talking, eased in and out around each answer. */
  const talk = useRef(0);
  const gestures = useMemo(() => makeGestures(gltf.scene), [gltf]);
  /** The brow lift of the phrase he is saying. */
  const emphasis = useRef(0);
  const offset = useRef({ x: 0, y: 0 });
  const waved = useRef(false);
  /** How many chirps of his hello he has said. */
  const said = useRef(HELLO.length);
  const oneShot = useRef<THREE.AnimationAction | null>(null);
  const hover = useRef(false);
  const wantDance = useRef(false);
  /** Where a finger came down, in screen space: a touch has no hover, so the tap itself is hit-tested. */
  const tap = useRef<{ x: number; y: number } | null>(null);
  const cta = useRef(false);
  const mood = useRef<Mood>([...REST]);
  const bounds = useRef<Bounds | null>(null);

  // Click on him (not on a link or button over him) and he dances.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (!hover.current) return;
      if (e.target instanceof Element && e.target.closest("a, button")) return;
      wantDance.current = true;
    };
    // A touch has no hover and not every phone browser sends a pointer click: a short, still press and release is the tap, and it is hit-tested on its own.
    let press: { x: number; y: number; at: number } | null = null;
    const down = (e: PointerEvent) => {
      press =
        e.pointerType === "mouse"
          ? null
          : { x: e.clientX, y: e.clientY, at: e.timeStamp };
    };
    const up = (e: PointerEvent) => {
      const p = press;
      press = null;
      if (
        !p ||
        e.timeStamp - p.at > 500 ||
        Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12 ||
        (e.target instanceof Element && e.target.closest("a, button"))
      )
        return;
      tap.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
      wantDance.current = true;
    };
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    // The hero's call to action gets his attention too: he wears the same surprise as when the cursor is on him.
    const over = (e: PointerEvent) => {
      cta.current =
        e.target instanceof Element && !!e.target.closest(".hero-actions a");
    };
    window.addEventListener("click", click);
    const out = () => {
      cta.current = false;
    };
    window.addEventListener("pointerover", over);
    document.addEventListener("pointerleave", out);
    return () => {
      window.removeEventListener("click", click);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointerover", over);
      document.removeEventListener("pointerleave", out);
      delete document.documentElement.dataset.robHover;
    };
  }, []);

  /** Plays a clip once, cross-faded in from whatever is running. The return to idle is queued in the frame loop. */
  const playOnce = (name: string, fade: number) => {
    const clip = THREE.AnimationClip.findByName(gltf.animations, name);
    const idle = THREE.AnimationClip.findByName(gltf.animations, "Idle");
    if (!clip || !idle) return;
    const action = mixer.clipAction(clip).reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play().crossFadeFrom(mixer.clipAction(idle), fade, false);
    oneShot.current = action;
  };

  useFrame(({ camera, clock }, dt) => {
    const home = intro.current >= 1 && progress.current < 0.05;
    // The shot has landed and he is still on the Home frame: he waves at the visitor, once.
    if (!waved.current && home) {
      waved.current = true;
      playOnce("Wave", 0.35);
      said.current = 0;
    }
    // And he says hello as he waves.
    const hi = oneShot.current;
    if (said.current < HELLO.length && hi?.getClip().name === "Wave") {
      if (hi.time >= HELLO[said.current]) {
        said.current++;
        play("chirp");
      }
    } else said.current = HELLO.length;
    if (wantDance.current) {
      wantDance.current = false;
      const at = tap.current;
      tap.current = null;
      if (at && turn.current)
        bounds.current ??= robotBounds(gltf.scene, turn.current);
      const hit =
        !at ||
        (!!turn.current &&
          !!bounds.current &&
          // A fingertip is wider than a cursor: the tap gets a roomier box.
          cursorOnRobot(
            at.x,
            at.y,
            camera,
            turn.current,
            bounds.current.clone().expandByScalar(0.3)
          ));
      if (!oneShot.current && home && hit) {
        playOnce("Dance", 0.5);
        sing();
      }
    }
    // Cross-fade back to idle while the clip is still playing, so there is never a frame
    // with no pose driving the rig (that gap was the hitch).
    const shot = oneShot.current;
    const settle = 0.6;
    if (shot && shot.time >= shot.getClip().duration - settle) {
      oneShot.current = null;
      const idle = THREE.AnimationClip.findByName(gltf.animations, "Idle");
      if (idle)
        mixer
          .clipAction(idle)
          .reset()
          .play()
          .crossFadeFrom(shot, settle, false);
    }

    // Is the cursor on him, and how close is it? Hit-tested against his box in his own space.
    let over = false;
    if (home && turn.current && cursor.live) {
      bounds.current ??= robotBounds(gltf.scene, turn.current);
      over = cursorOnRobot(
        cursor.x,
        cursor.y,
        camera,
        turn.current,
        bounds.current
      );
    }
    const hovering = over && !oneShot.current;
    if (hovering !== hover.current) {
      hover.current = hovering;
      if (hovering) document.documentElement.dataset.robHover = "";
      else delete document.documentElement.dataset.robHover;
    }
    // Brows lift in surprise while the cursor is on him, and into a warm smile while he waves; otherwise a kind, alive rest.
    const waving = oneShot.current?.getClip().name === "Wave";
    stepMood(
      mood.current,
      hovering || (cta.current && home && !oneShot.current),
      waving,
      clock.elapsedTime,
      dt
    );

    // The shot: seated in the audience, then up, along the room, to his mark. All of it is the scroll position.
    const pos = journey.current;
    const p = walkPose(pose.current, pos);
    const m = moves.current;
    if (m && pos > 0.5 && !oneShot.current) {
      live.current = true;
      driveMoves(
        m,
        p,
        ease(seg(progress.current, [0.5, 0.7])) *
          (1 - ease(seg(pos, [1.2, 1.3])))
      );
    } else if (m && live.current && pos <= 0.5) {
      live.current = false;
      resetMoves(m);
    }
    // Footsteps on the stride (two a cycle), so they follow the scroll, backwards too.
    const step = Math.floor(p.x / (STRIDE / 2));
    if (step !== steps.current && p.moving > 0.5 && pos > 1.2) play("step");
    steps.current = step;
    // His paint turns from the hero's polished metal to the matte palette as the daylight takes over.
    // As Projects lands he trades the hero's metal for the crowd's own dim paint, so he is one of them in the row, in the same light.
    const crowd = ease(seg(pos, [0.7, 1]));
    const k = ease(seg(pos, [1.15, 1.65]));
    const mix = crowd + k * 10;
    if (mix !== matte.current) {
      matte.current = mix;
      paintCoats(coats.current, crowd, k);
    }
    // The projector's cold rim on his edges, as on the rest of the audience, fading as the daylight takes over.
    const rim =
      0.3 *
      crowd *
      ease(seg(progress.current, BEAT.picture)) *
      (1 - daylight());
    rimCoats(coats.current, rim);
    // Arrived on his mark: the interview opens. On a direct load he waits for the loader to lift, so we see him say hello.
    if (!arrived.current && pos >= 1.995 && getLoading().entered) {
      arrived.current = true;
      // He turns to us and waves as he arrives, then the interview opens.
      if (heading.dir > 0 && !oneShot.current) playOnce("Wave", 0.35);
      greet();
    } else if (arrived.current && pos < 1.9) arrived.current = false;

    // Take last frame's head offset back out first: a bone the clip does not key would otherwise keep adding it up and spin.
    if (head) turnHead(head, -offset.current.y, -offset.current.x);
    if (gestures) undoGestures(gestures);
    mixer.update(dt);
    // After the mixer: the clips key the face morphs too (Wave flashes its own expression), so our eased mood must have the last word.
    setBrows(faces, mood.current[0] + emphasis.current, mood.current[1]);
    if (head) {
      // His head follows the cursor on top of the animated pose (applied after the mixer, which rewrites the bones each frame).
      // It lets go while he waves or dances and as he turns away.
      // On his mark he looks at us (his body is turned a little toward the text), then the cursor takes his head; he lets go as he walks on.
      const settled = ease(seg(pos, [1.96, 2]));
      const goal =
        reduced.current || oneShot.current || asking.speaking
          ? 0
          : Math.max(1 - seg(progress.current, BEAT.turn), settled) *
            // The zoom has him square to the lens: the cursor lets go of his head.
            (1 - ease(seg(pos, [ZOOM[0], ZOOM[0] + 0.1])));
      look.current = THREE.MathUtils.damp(look.current, goal, 4, dt);
      // A nod when a question is sent.
      const since = performance.now() / 1000 - asking.sentAt;
      const nod = since < 0.6 ? Math.sin((Math.PI * since) / 0.6) * 0.18 : 0;
      // While an answer types on he talks: nods in the head and a slow sway, eased in and out.
      talk.current = THREE.MathUtils.damp(
        talk.current,
        asking.speaking && !reduced.current && !oneShot.current ? settled : 0,
        5,
        dt
      );
      const now = clock.elapsedTime;
      // He nods along as he talks: about one soft nod a second, with a small fast beat on the syllables.
      const bob =
        talk.current *
        (0.09 * (0.5 - 0.5 * Math.cos(now * 6.3)) +
          0.015 * Math.sin(now * 9.1));
      const sway = talk.current * 0.06 * Math.sin(now * 1.7);
      // His hands talk too, and his brows lift on a phrase's emphasis.
      if (gestures) emphasis.current = gesture(gestures, talk.current, now, dt);
      offset.current.y = pointer.x * 0.5 * look.current - 0.12 * settled + sway;
      offset.current.x = pointer.y * 0.3 * look.current + nod * settled + bob;
      turnHead(head, offset.current.y, offset.current.x);
      // Where his eye is, for the About → Contact push-in to ride.
      if (pos > 1.9) {
        head.updateWorldMatrix(true, false);
        head.localToWorld(eye.pos.set(EYE.x, EYE.y, EYE.z));
        eye.facing.set(0, 0, 1).transformDirection(head.matrixWorld);
      }
    }
    if (turn.current) {
      // A small wind-up against the turn, then round to face the screen.
      const t = seg(progress.current, BEAT.turn);
      // Home's own turn (a wind-up, then round to face the screen) rules until he sets off; then it is the walk's facing.
      const home =
        Math.PI * ease(t) -
        0.12 * Math.sin(Math.PI * seg(t, [0, 0.25])) +
        // He turns a touch toward the pointer, so the scene answers the hand.
        pointer.x * 0.18 * (1 - t);
      turn.current.rotation.y =
        THREE.MathUtils.lerp(home, p.yaw, p.lean) +
        // Talking, his body follows his head a little, slower and smaller.
        talk.current * 0.035 * Math.sin(clock.elapsedTime * 0.9);
      turn.current.position.x = p.x;
      turn.current.position.z = p.z;
    }
  });

  return (
    <group ref={turn} position={[0, FLOOR_Y, 0]}>
      <primitive object={gltf.scene} />
    </group>
  );
}
