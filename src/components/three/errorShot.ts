import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

import { PALETTE, steel } from "./HeroRobot";

/**
 * The camera's frame on the set, filled in each frame by the rig: its centre line, distance, how fast it widens with depth,
 * and its top at the robot's depth.
 */
export const frame = {
  cx: 0,
  dist: 20,
  spread: 0.3,
  top: 6,
  shake: 0,
};
/** The right edge of the frame at depth `z`. */
export const rightEdge = (z: number) =>
  frame.cx + (frame.dist - z) * frame.spread;

const foot = new THREE.Vector3();

/**
 * How far one cycle of the walk carries him, at his size: a planted foot slides back across its whole reach
 * once per step, two steps a cycle. Measured from the clip itself, so the feet stay planted at any scale.
 */
export function measureStride(
  mixer: THREE.AnimationMixer,
  walk: THREE.AnimationAction,
  body: THREE.Object3D
) {
  const bone = boneNamed(body, "Foot.L");
  if (!bone) return 0;
  walk.play().setEffectiveWeight(1);
  let min = Infinity;
  let max = -Infinity;
  for (let k = 0; k < 24; k++) {
    walk.time = (k / 24) * walk.getClip().duration;
    mixer.update(0);
    body.updateMatrixWorld(true);
    body.worldToLocal(bone.getWorldPosition(foot));
    min = Math.min(min, foot.z);
    max = Math.max(max, foot.z);
  }
  // Left playing, the walk would blend into every other clip (the crash's fall comes out half sitting, the head adrift).
  walk.stop();
  // Back in the body's units, scaled to the set.
  return 2 * (max - min) * body.scale.z;
}

/** Steady walking, then the last stretch over which he slows to a stop (and, leaving, picks up speed): long, so neither is abrupt. */
const BRAKE = 0.9;

/** How far he has walked after `t` seconds of a `d`-long walk at `speed` units a second, and his pace as a share of full. */
function walkIn(t: number, d: number, speed: number) {
  const brake = Math.min(BRAKE, d);
  const cruise = (d - brake) / speed;
  if (t < cruise) return { x: speed * t, pace: 1 };
  const s = Math.min(1, (t - cruise) / ((2 * brake) / speed));
  return { x: d - brake + brake * (1 - (1 - s) ** 2), pace: 1 - s };
}
/** The walk-in played backwards in time: how far he has walked from his mark `t` seconds into leaving, and his pace. */
export function walkOut(t: number, d: number, speed: number) {
  const back = walkIn(walkTime(d, speed) - t, d, speed);
  return { x: d - back.x, pace: back.pace };
}
/** Seconds the walk-in takes. */
export const walkTime = (d: number, speed: number) =>
  (d + Math.min(BRAKE, d)) / speed;

/** His height on this set, in set units. */
const HEIGHT = 4.6;

/** His own copy of the rig in the hero's metals, standing on y = 0 at the set's height (the loader's cache is shared with the site and stays untouched). */
export function dress(gltf: GLTF) {
  const body = clone(gltf.scene);
  const made = new Map<string, THREE.MeshPhysicalMaterial>();
  const faces: THREE.Mesh[] = [];
  body.traverse(obj => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = true;
    // Drawn even when his bind-pose bounds say he is off-frame: culled, he pops in late at the edge, an arm first.
    obj.frustumCulled = false;
    if (obj.morphTargetDictionary?.Surprised !== undefined) faces.push(obj);
    const old = obj.material;
    if (!(old instanceof THREE.MeshStandardMaterial) || !PALETTE[old.name])
      return;
    let mat = made.get(old.name);
    if (!mat) {
      mat = steel(old.name, old.flatShading);
      made.set(old.name, mat);
    }
    obj.material = mat;
  });
  // A fresh clone has never been drawn: pose its skeleton first, or the skinned boxes measure garbage.
  body.updateMatrixWorld(true);
  body.traverse(obj => {
    if (!(obj instanceof THREE.SkinnedMesh)) return;
    obj.skeleton.update();
    obj.computeBoundingBox();
  });
  const box = new THREE.Box3().setFromObject(body);
  const scale = HEIGHT / (box.max.y - box.min.y);
  body.scale.setScalar(scale);
  body.position.y = -box.min.y * scale;
  return { body, faces, materials: [...made.values()] };
}

/**
 * A bone by its name in the source file. The loader strips dots ("Shoulder.L" is "ShoulderL") and numbers a name
 * that a mesh already uses ("Torso" is "Torso_1"), so a plain name lookup can hand back a mesh instead.
 */
export function boneNamed(body: THREE.Object3D, name: string) {
  const want = name.replace(/\./g, "");
  let found: THREE.Bone | undefined;
  body.traverse(obj => {
    if (found || !(obj instanceof THREE.Bone)) return;
    if (obj.name === want || obj.name.replace(/_\d+$/, "") === want)
      found = obj;
  });
  return found;
}

/**
 * Takes the hand-posed turns back off before the mixer runs, so they never add up frame on frame. It puts back the
 * mixer's own last pose, not the rest pose: the mixer skips writing a bone whose value has not changed, and a bone
 * reset to rest would then sit at rest for those frames (a snap of the arm, or the head).
 */
export function untwist(bones: Bones) {
  const held = Object.values(bones)
    .filter(b => b !== undefined)
    .map(b => [b, b.quaternion.clone()] as const);
  return {
    /** Before the mixer: back to what it posed last. */
    undo: () => {
      for (const [b, q] of held) b.quaternion.copy(q);
    },
    /** After the mixer, before any hand-posing: remember what it posed. */
    keep: () => {
      for (const [b, q] of held) q.copy(b.quaternion);
    },
  };
}

/** The bones the error scenes pose by hand. */
export function findBones(body: THREE.Object3D) {
  const bone = (name: string) => boneNamed(body, name);
  return {
    head: bone("Head"),
    chest: bone("Torso"),
    waist: bone("Abdomen"),
    shoulderL: bone("Shoulder.L"),
    shoulderR: bone("Shoulder.R"),
    armL: bone("UpperArm.L"),
    armR: bone("UpperArm.R"),
    foreL: bone("LowerArm.L"),
    foreR: bone("LowerArm.R"),
  };
}
export type Bones = ReturnType<typeof findBones>;

/** The clips the error scenes play. Idle's own head track snaps a quick glance every loop, so it is dropped: his head is left to the look-around alone. */
export function actions(
  mixer: THREE.AnimationMixer,
  gltf: GLTF,
  head: string | undefined
) {
  const action = (name: string, keep = (_: string) => true) => {
    const clip = THREE.AnimationClip.findByName(gltf.animations, name)?.clone();
    if (!clip) return null;
    clip.tracks = clip.tracks.filter(t => keep(t.name));
    return mixer.clipAction(clip);
  };
  return {
    idle: action("Idle", track => !track.startsWith(`${head}.`)),
    walk: action("Walking"),
    jump: action("Jump"),
    death: action("Death"),
  };
}
