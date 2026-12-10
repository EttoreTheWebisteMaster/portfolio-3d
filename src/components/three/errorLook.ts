import * as THREE from "three";

import type { Bones } from "./errorShot";

/** One beat of the 404 performance, a row per moment: seconds in, then the channels below, in this order. */
const CHANNELS = [
  "turn", // whole body about the vertical, radians (+ to screen-right; 0 faces the camera, -π is his back)
  "yaw", // head glance on top of the turn
  "pitch", // head down
  "tilt", // head roll
  "surprise", // wide eyes, brows up
  "worry", // brows knit
] as const;
type Pose = Record<(typeof CHANNELS)[number], number>;

/**
 * The confused man from the film, seven seconds: back to us, he turns round, and in one flowing move looks to his
 * left, right, a little less left, then at us, and opens his hands palm-up ("where is everyone?"). Angles are radians.
 */
/* prettier-ignore */
const BEATS: [number, ...number[]][] = [
  //  at   turn   yaw   pitch  tilt  surp  worry
  [0, -3.14, 0.00, 0.00, 0.00, 0.00, 0.00],
  [0.51, -3.14, 0.40, 0.00, 0.00, 0.00, 0.00],
  [1.86, 0.00, 0.00, 0.00, 0.00, 0.40, 0.00],
  [2.59, 0.00, 0.65, 0.00, 0.08, 0.70, 0.00],
  [3.41, 0.00, -0.65, 0.00, -0.08, 0.70, 0.15],
  [4.14, 0.00, 0.35, 0.00, 0.06, 0.70, 0.25],
  [4.86, 0.00, 0.00, 0.00, 0.10, 0.90, 0.10],
  [5.04, 0.00, 0.00, 0.00, 0.12, 1.00, 0.10],
  [5.49, 0.00, 0.00, 0.00, 0.12, 1.00, 0.10],
  [6.21, 0.00, 0.00, 0.00, 0.04, 0.30, 0.30],
  [6.84, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00],
];
/** Seconds of acting before he turns away: the walk out takes the time it takes, after. */
export const LEAVE = 5.76;
/** The reduced-motion still: facing us, hand open, palm up. */
export const STILL = 4.95;
/** When his arms start to open, and how long they take: one flowing arc: up, a small overshoot, then straight into the fall, no hold. */
const RAISE = 4.23;
const LIFT = 0.77;
/** When they let go, and how long they take to fall. */
const DROP = 4.95;
const FALL = 0.68;
/** The arms' whole rise and fall, in seconds: his "welp" lasts exactly this long. */
export const SHRUG = DROP + FALL - RAISE;
/** When the "welp" starts: as the arms start to open. */
export const SHRUG_AT = RAISE;
/** Overshoot of the lift. */
const OVER = 1.2;

/** How far his arms are open at `u` (0 hanging, 1 open): thrown up fast and settling, then dropped under gravity so they speed up and swing out a touch when they reach the end. */
function arms(u: number) {
  const up = THREE.MathUtils.clamp((u - RAISE) / LIFT, 0, 1);
  const lift = 1 + (OVER + 1) * (up - 1) ** 3 + OVER * (up - 1) ** 2;
  const s = THREE.MathUtils.clamp((u - DROP) / FALL, 0, 1);
  if (u < DROP) return lift;
  const swing = Math.sin(
    Math.PI * THREE.MathUtils.clamp((u - DROP - FALL) / 0.3, 0, 1)
  );
  return 1 - s * s + 0.1 * swing;
}

/** How far his head leads his body on a turn, in seconds. */
const LEAD = 0.25;

/** How fast each channel moves through beat `i`: still at a hold or a peak (so nothing overshoots), else the slope across it. */
const slope = (i: number, c: number) => {
  if (i === 0 || i === BEATS.length - 1) return 0;
  const a = BEATS[i - 1];
  const m = BEATS[i];
  const b = BEATS[i + 1];
  if ((m[c] - a[c]) * (b[c] - m[c]) <= 0) return 0;
  return (b[c] - a[c]) / (b[0] - a[0]);
};

/** The pose at `u` seconds in: a cubic through the beats with matched speeds, ease-in-out at every one. */
function look(u: number): Pose {
  const t = THREE.MathUtils.clamp(u, 0, BEATS[BEATS.length - 1][0] - 1e-6);
  const i = BEATS.findIndex(b => b[0] > t) - 1;
  const a = BEATS[i];
  const b = BEATS[i + 1];
  const h = b[0] - a[0];
  const s = (t - a[0]) / h;
  // Hermite basis: position at both ends, speed at both ends.
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
  const h10 = s ** 3 - 2 * s ** 2 + s;
  const h01 = -2 * s ** 3 + 3 * s ** 2;
  const h11 = s ** 3 - s ** 2;
  const pose = {} as Pose;
  CHANNELS.forEach((key, k) => {
    const c = k + 1;
    pose[key] =
      h00 * a[c] +
      h10 * h * slope(i, c) +
      h01 * b[c] +
      h11 * h * slope(i + 1, c);
  });
  return pose;
}

/** Which way he faces at `u`, with the heading he takes leaving (`heading`, radians) blended in from `LEAVE`. */
export const facing = (u: number, heading: number) =>
  look(u).turn + heading * THREE.MathUtils.smoothstep(u, LEAVE, LEAVE + 0.6);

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
const roller = new THREE.Quaternion();

/** Rolls a bone about its own long axis. */
function roll(bone: THREE.Object3D | undefined, angle: number) {
  if (bone && angle !== 0)
    bone.quaternion.multiply(roller.setFromAxisAngle(Y, angle));
}

/**
 * The performance at `u` seconds, on top of what the mixer posed. `heading` is the way he faces leaving, so his head can
 * lead that turn too. The head leads every turn by a fraction of a second, the chest follows and the waist behind that,
 * so each turn rolls down the spine like a person's. Returns the face, for the brows to follow.
 */
export function perform(
  bones: Bones,
  body: THREE.Object3D,
  u: number,
  heading: number
) {
  const head = look(u);
  const chest = look(u - 0.08);
  const arm = arms(u);
  const lead = THREE.MathUtils.clamp(
    facing(u + LEAD, heading) - facing(u, heading),
    -0.7,
    0.7
  );
  twist(bones.waist, body, Y, 0.1 * chest.yaw);
  twist(bones.chest, body, Y, 0.25 * chest.yaw);
  twist(bones.head, body, Y, head.yaw + lead);
  twist(bones.head, body, X, head.pitch);
  twist(bones.head, body, Z, head.tilt);
  // Arms out to the sides, elbows bent, hands turned palm up.
  twist(bones.shoulderL, body, Z, 0.1 * arm * 0.5);
  twist(bones.shoulderR, body, Z, -0.1 * arm);
  twist(bones.armL, body, Z, 0.9 * arm * 0.5);
  twist(bones.armR, body, Z, -1.1 * arm);
  twist(bones.foreL, body, X, -0.6 * arm * 0.5);
  twist(bones.foreR, body, X, -0.9 * arm);
  roll(bones.foreL, -1.5 * arm * arm * 0.5);
  roll(bones.foreR, 1.5 * arm * arm);
  return head;
}
