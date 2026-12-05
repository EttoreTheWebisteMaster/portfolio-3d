import * as THREE from "three";

import type { Bones } from "./errorShot";

/**
 * One beat of the 404 look-around: where he looks (radians, + to his left), the head's tilt, the shrug, how far his
 * hands open out, and his face: how surprised (wide eyes, brows up) and how worried (brows knit).
 */
type Beat = {
  at: number;
  yaw: number;
  tilt: number;
  shrug: number;
  open: number;
  surprise: number;
  worry: number;
};
type Pose = Omit<Beat, "at">;
const CHANNELS = ["yaw", "tilt", "shrug", "open", "surprise", "worry"] as const;

/**
 * The confused look-around from the film, about three seconds from when he faces the camera: a look to his left,
 * one to his right, a glance back over his left shoulder, then back to the front, arms opening wide with a
 * shrug, held a beat, his face moving with each look. One continuous curve through the beats: he never stops dead mid-way.
 */
const LOOK: Beat[] = [
  { at: 0, yaw: 0, tilt: 0, shrug: 0, open: 0, surprise: 0.2, worry: 0 },
  {
    at: 0.6,
    yaw: 0.5,
    tilt: 0.05,
    shrug: 0,
    open: 0.1,
    surprise: 0.55,
    worry: 0,
  },
  {
    at: 1.2,
    yaw: -0.5,
    tilt: -0.05,
    shrug: 0,
    open: 0.1,
    surprise: 0.3,
    worry: 0.4,
  },
  {
    at: 1.85,
    yaw: 0.8,
    tilt: 0.07,
    shrug: 0,
    open: 0.15,
    surprise: 0.7,
    worry: 0.1,
  },
  {
    at: 2.4,
    yaw: 0,
    tilt: -0.06,
    shrug: 0.6,
    open: 1,
    surprise: 0.2,
    worry: 0.6,
  },
  {
    at: 2.8,
    yaw: 0,
    tilt: -0.05,
    shrug: 0.5,
    open: 1,
    surprise: 0.2,
    worry: 0.6,
  },
  { at: 3.3, yaw: 0, tilt: 0, shrug: 0, open: 0, surprise: 0.2, worry: 0.2 },
];
/** Seconds the look-around takes. */
export const PERFORMANCE = LOOK[LOOK.length - 1].at;

/** How fast each channel moves through beat `i`: the slope from the beat before to the one after (still at the ends). */
const slope = (i: number, key: keyof Pose) => {
  if (i === 0 || i === LOOK.length - 1) return 0;
  const a = LOOK[i - 1];
  const b = LOOK[i + 1];
  return (b[key] - a[key]) / (b.at - a.at);
};

/** The look at `u` seconds in: a cubic through the beats with matched speeds, so the motion flows through each one. */
function look(u: number): Pose {
  const t = THREE.MathUtils.clamp(u, 0, PERFORMANCE - 1e-6);
  const i = LOOK.findIndex(b => b.at > t) - 1;
  const a = LOOK[i];
  const b = LOOK[i + 1];
  const h = b.at - a.at;
  const s = (t - a.at) / h;
  // Hermite basis: position at both ends, speed at both ends.
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
  const h10 = s ** 3 - 2 * s ** 2 + s;
  const h01 = -2 * s ** 3 + 3 * s ** 2;
  const h11 = s ** 3 - s ** 2;
  const pose = {} as Pose;
  for (const key of CHANNELS)
    pose[key] =
      h00 * a[key] +
      h10 * h * slope(i, key) +
      h01 * b[key] +
      h11 * h * slope(i + 1, key);
  // The cubic can dip just under zero between beats: a shrug, a hand or a face never goes below rest.
  for (const key of ["shrug", "open", "surprise", "worry"] as const)
    pose[key] = Math.max(0, pose[key]);
  return pose;
}

const parent = new THREE.Quaternion();
const back = new THREE.Quaternion();
const turn = new THREE.Quaternion();
const axis = new THREE.Vector3();

/** Turns a bone about an axis given in the robot's own space, on top of what the mixer posed this frame. */
function twist(
  bone: THREE.Object3D | undefined,
  root: THREE.Object3D,
  local: THREE.Vector3,
  angle: number
) {
  if (!bone?.parent || angle === 0) return;
  root.getWorldQuaternion(turn);
  axis.copy(local).applyQuaternion(turn);
  bone.parent.getWorldQuaternion(parent);
  turn.setFromAxisAngle(axis, angle);
  // In the parent's space: P⁻¹ · Q · P, so the turn happens about the axis as the robot holds it.
  back.copy(parent).invert();
  bone.quaternion.premultiply(back.multiply(turn).multiply(parent));
}

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);

/**
 * The look-around at `u` seconds, on top of what the mixer posed. The head leads, the chest follows a beat behind
 * and the waist behind that, so every turn rolls down the spine like a person's; the feet stay planted.
 * Returns the head's beat, for the face to follow.
 */
export function perform(bones: Bones, body: THREE.Object3D, u: number) {
  const head = look(u);
  const chest = look(u - 0.06);
  const waist = look(u - 0.12);
  twist(bones.waist, body, Y, 0.22 * waist.yaw);
  twist(bones.chest, body, Y, 0.26 * chest.yaw);
  twist(bones.head, body, Y, 0.52 * head.yaw);
  twist(bones.head, body, Z, head.tilt);
  twist(bones.shoulderL, body, Z, 0.12 * chest.shrug);
  twist(bones.shoulderR, body, Z, -0.12 * chest.shrug);
  // Arms open wide, hands well away from his sides, forearms out and forward: the big "where is it?".
  twist(bones.armL, body, Z, 0.75 * chest.open);
  twist(bones.armR, body, Z, -0.75 * chest.open);
  twist(bones.foreL, body, X, -0.4 * chest.open);
  twist(bones.foreR, body, X, -0.4 * chest.open);
  return head;
}
