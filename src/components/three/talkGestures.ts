import * as THREE from "three";

type V3 = [number, number, number];
type Part = { Shoulder?: V3; UpperArm?: V3; LowerArm?: V3 };
/** A speech gesture, written for the left hand leading (the right mirrors it): offsets in radians on top of the Idle pose. */
type Pose = {
  lead: Part;
  /** The other hand; omitted, it mirrors the lead (a two-handed gesture). */
  other?: Part;
  spine?: V3;
  neck?: V3;
  brow: number;
};

// Axes measured on this rig: UpperArm +x brings the arm forward, LowerArm +x lifts the forearm, Shoulder +z raises the arm out,
// LowerArm -z folds the forearm in across the body, Abdomen +x leans in, Neck +z tilts the head. The right side mirrors y and z.
const REST: Part = { UpperArm: [0.08, 0, 0], LowerArm: [0.15, 0, 0] };
const POSES: Pose[] = [
  // Explaining: both hands in front of him, at the waist.
  {
    lead: { UpperArm: [0.6, 0, 0], LowerArm: [0.5, 0.15, -0.45] },
    spine: [0.04, 0, 0],
    brow: 0.15,
  },
  // Opening up: both hands out, palms turned to us.
  {
    lead: {
      Shoulder: [0, 0, 0.05],
      UpperArm: [0.45, 0, 0],
      LowerArm: [0.6, 0.3, -0.1],
    },
    neck: [0, 0, 0.06],
    brow: 0.35,
  },
  // Offering a point with one hand, turned a little toward it.
  {
    lead: {
      Shoulder: [0, 0, 0.1],
      UpperArm: [0.6, 0, 0],
      LowerArm: [0.5, 0.3, 0.1],
    },
    other: REST,
    spine: [0.02, -0.06, 0],
    neck: [0, 0, -0.08],
    brow: 0.25,
  },
  // Making a point: one forearm up high, the hand doing the beats.
  {
    lead: { UpperArm: [0.7, 0, 0], LowerArm: [0.9, 0, -0.2] },
    other: { UpperArm: [0.1, 0, 0] },
    spine: [0.05, -0.06, 0],
    brow: 0.4,
  },
  // A small shrug: shoulders up, palms out, head tilted.
  {
    lead: {
      Shoulder: [0, 0, 0.08],
      UpperArm: [0.2, 0, 0],
      LowerArm: [0.45, 0.3, 0.08],
    },
    neck: [0, 0, 0.1],
    brow: 0.45,
  },
  // A breath between phrases: hands nearly down.
  { lead: REST, brow: 0 },
];

const BONES = ["Shoulder", "UpperArm", "LowerArm"] as const;

type Joint = {
  bone: THREE.Object3D;
  /** Where it is easing to (before `talk`), a halfway follower, and where it is now. */
  goal: THREE.Vector3;
  mid: THREE.Vector3;
  now: THREE.Vector3;
  /** What was added last frame, taken back out before the mixer poses the bone again. */
  added: THREE.Vector3;
};

type Gestures = {
  joints: Map<string, Joint>;
  next: number;
  last: number;
  /** The phrase's brow lift, and two followers easing toward it. */
  brow: number;
  browMid: number;
  browNow: number;
};

/** His arms, spine and neck, for speech gestures on top of the mixer's pose. Null if the rig lacks the forearms (three drops the dot: `LowerArm.L` is `LowerArmL`). */
export function makeGestures(scene: THREE.Object3D): Gestures | null {
  const names = [...BONES.flatMap(b => [`${b}L`, `${b}R`]), "Abdomen", "Neck"];
  const joints = new Map<string, Joint>();
  // Bones only: some meshes share a bone's name.
  scene.traverse(o => {
    if (
      (o as THREE.Bone).isBone &&
      names.includes(o.name) &&
      !joints.has(o.name)
    )
      joints.set(o.name, {
        bone: o,
        goal: new THREE.Vector3(),
        mid: new THREE.Vector3(),
        now: new THREE.Vector3(),
        added: new THREE.Vector3(),
      });
  });
  return joints.has("LowerArmL") && joints.has("LowerArmR")
    ? { joints, next: 0, last: -1, brow: 0, browMid: 0, browNow: 0 }
    : null;
}

const add = (bone: THREE.Object3D, v: THREE.Vector3, sign: 1 | -1) => {
  bone.rotation.x += v.x * sign;
  bone.rotation.y += v.y * sign;
  bone.rotation.z += v.z * sign;
};

/** Takes last frame's gesture back out: call before `mixer.update`, so a bone the clip does not key never drifts. */
export function undoGestures(g: Gestures) {
  for (const j of g.joints.values()) add(j.bone, j.added, -1);
}

function aim(
  g: Gestures,
  name: string,
  v: V3 | undefined,
  mirror: boolean,
  size: number
) {
  const m = mirror ? -1 : 1;
  g.joints
    .get(name)
    ?.goal.set(v?.[0] ?? 0, (v?.[1] ?? 0) * m, (v?.[2] ?? 0) * m)
    .multiplyScalar(size);
}

/** A new phrase: a different gesture, led by either hand, a little bigger or smaller each time. */
function phrase(g: Gestures) {
  let i = Math.floor(Math.random() * POSES.length);
  if (i === g.last) i = (i + 1) % POSES.length;
  g.last = i;
  const pose = POSES[i];
  const right = Math.random() < 0.5;
  const size = 0.75 + Math.random() * 0.35;
  const [lead, other] = right ? ["R", "L"] : ["L", "R"];
  for (const b of BONES) {
    aim(g, `${b}${lead}`, pose.lead[b], right, size);
    aim(g, `${b}${other}`, (pose.other ?? pose.lead)[b], !right, size);
  }
  aim(g, "Abdomen", pose.spine, right, size);
  aim(g, "Neck", pose.neck, right, size);
  g.brow = pose.brow * size;
}

/**
 * Speech gestures, after `mixer.update`. Every phrase (1.3 to 2.5 s) he moves into a new gesture with his shoulders, arms, spine
 * and head; raised forearms keep small beats on the words. `talk` (0–1) eases all of it in and out. Returns a brow lift.
 */
export function gesture(g: Gestures, talk: number, time: number, dt: number) {
  if (talk > 0.01 && time >= g.next) {
    g.next = time + 1.3 + Math.random() * 1.2;
    phrase(g);
  }
  for (const [name, j] of g.joints) {
    const hand = name.startsWith("LowerArm");
    // The hands lead; shoulders, spine and head follow a beat behind, like a body behind its gesture.
    // Two damps in a row ease in as well as out, so a new gesture never starts with a jerk.
    const rate = hand ? 6 : 4.5;
    const { goal, mid, now } = j;
    mid.set(
      THREE.MathUtils.damp(mid.x, goal.x * talk, rate, dt),
      THREE.MathUtils.damp(mid.y, goal.y * talk, rate, dt),
      THREE.MathUtils.damp(mid.z, goal.z * talk, rate, dt)
    );
    now.set(
      THREE.MathUtils.damp(now.x, mid.x, rate, dt),
      THREE.MathUtils.damp(now.y, mid.y, rate, dt),
      THREE.MathUtils.damp(now.z, mid.z, rate, dt)
    );
    j.added.copy(now);
    if (hand)
      j.added.x +=
        0.07 * now.x * Math.sin(time * 4.5 + (name.endsWith("L") ? 0 : 1.6));
    if (name === "Abdomen") j.added.y += talk * 0.03 * Math.sin(time * 1.3);
    add(j.bone, j.added, 1);
  }
  // Like a face, brows lift a little quicker than they fall, and ease both ways.
  const lift = g.brow * talk;
  const rate = lift > g.browNow ? 4 : 2.5;
  g.browMid = THREE.MathUtils.damp(g.browMid, lift, rate, dt);
  g.browNow = THREE.MathUtils.damp(g.browNow, g.browMid, rate, dt);
  // And on top, a small lift on the stressed words, as a face moves along with its voice.
  const beat = Math.max(0, Math.sin(time * 2.9));
  return g.browNow + talk * 0.15 * beat * beat;
}
