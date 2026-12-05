import * as THREE from "three";

/** One forearm and the gesture it is easing toward. */
type Arm = {
  bone: THREE.Object3D;
  side: 1 | -1;
  lift: number;
  goal: number;
  phase: number;
  /** What was added last frame, taken back out before the mixer poses the arm again. */
  added: THREE.Euler;
};

type Gestures = {
  arms: Arm[];
  next: number;
  lead: number;
  brow: number;
};

/** His forearms, for speech gestures on top of the mixer's pose. Null if the rig lacks them (three drops the dot: `LowerArm.L` is `LowerArmL`). */
export function makeGestures(scene: THREE.Object3D): Gestures | null {
  const arms = (["L", "R"] as const).flatMap((s, i) => {
    const bone = scene.getObjectByName(`LowerArm${s}`);
    const side: 1 | -1 = i ? -1 : 1;
    return bone
      ? [
          {
            bone,
            side,
            lift: 0,
            goal: 0,
            phase: i * 1.6,
            added: new THREE.Euler(),
          },
        ]
      : [];
  });
  return arms.length ? { arms, next: 0, lead: 0, brow: 0 } : null;
}

const add = (bone: THREE.Object3D, e: THREE.Euler, sign: 1 | -1) => {
  bone.rotation.x += e.x * sign;
  bone.rotation.z += e.z * sign;
};

/** Takes last frame's gesture back out: call before `mixer.update`, so a bone the clip does not key never drifts. */
export function undoGestures(g: Gestures) {
  for (const a of g.arms) add(a.bone, a.added, -1);
}

/**
 * Speech gestures, after `mixer.update`. Every phrase (1 to 2 s) one hand leads and the other rests lower; each forearm keeps a small
 * beat while it is up. `talk` (0–1) eases all of it in and out. Returns a brow lift for the phrase's emphasis.
 */
export function gesture(g: Gestures, talk: number, time: number, dt: number) {
  if (talk > 0.01 && time >= g.next) {
    g.next = time + 1 + Math.random();
    g.lead = 1 - g.lead;
    g.brow = Math.random() < 0.5 ? 0.25 + Math.random() * 0.2 : 0;
    g.arms.forEach((a, i) => {
      a.goal =
        i === g.lead ? 0.55 + Math.random() * 0.45 : Math.random() * 0.35;
    });
  }
  for (const a of g.arms) {
    a.lift = THREE.MathUtils.damp(a.lift, a.goal * talk, 3.5, dt);
    const beat = 0.12 * a.lift * Math.sin(time * 7 + a.phase);
    // Forearm up toward the listener and a little open (+x lifts it in this rig).
    a.added.set(0.6 * a.lift + beat, 0, a.side * 0.12 * a.lift);
    add(a.bone, a.added, 1);
  }
  return g.brow * talk;
}
