import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

import { GRAVITY } from "./crowdHands";
import { Sparks } from "./errorFx";
import {
  actions,
  boneNamed,
  type Bones,
  dress,
  findBones,
  untwist,
  measureStride,
  frame,
  rightEdge,
  walkOut,
  walkTime,
} from "./errorShot";
import { perform, PERFORMANCE } from "./errorLook";
import { FLOOR_Y } from "./HeroLight";
import { setBrows } from "./robotLook";

export type Scene = "lost" | "crash";

/** On the crash page, a beat of the empty set before he drops in, so the copy lands first. */
const CUE = 0.2;
/** How far back on the set he walks out: a little behind his mark, so he crosses the room nearly side-on. */
const DEPTH = -1.5;
/** How far outside the frame's edge he walks before he is gone: his whole body and swinging arms, with room to spare. */
const OUTSIDE = 3;
/** How much quicker than the clip he walks on the 404. */
const BRISK = 1.3;
/** Leaving, he is a little way into his turn before his first step. */
const STEP_OFF = 0.3;
/** The joints that short out on the wreck. */
const SPARKING = ["UpperArm.R", "Neck", "LowerArm.L", "UpperLeg.L"];

const at = new THREE.Vector3();

/**
 * The robot of the error pages, on his own copy of the rig (the loader's cache is shared with the site).
 * `lost`: looks around on his mark, like the man in the film, then walks off. `crash`: falls from the sky and dies, the wreck sparking.
 */
export class ErrorActor {
  readonly root = new THREE.Group();
  readonly sparks = new Sparks();
  private body: THREE.Object3D;
  private mixer: THREE.AnimationMixer;
  private faces: THREE.Mesh[];
  private materials: THREE.Material[];
  private bones: Bones;
  private hold: ReturnType<typeof untwist>;
  private sparking: THREE.Object3D[];
  private clips: Record<string, THREE.AnimationAction | null>;
  private t = 0;
  /** Set once his shaders are built and the lights come up: his clock waits for it, so nothing plays in the dark. */
  ready = false;
  private landed = -1;
  private fall = { y: 0, v: 0 };
  private nextSpark = 0;
  /** Where his walk out ends, fixed on his first frame so a resize or a camera move never drags him sideways. */
  private from = 0;
  /** How far one walk cycle carries him (set units). */
  private stride = 3;

  constructor(
    gltf: GLTF,
    private scene: Scene,
    private reduced: boolean
  ) {
    const dressed = dress(gltf);
    this.body = dressed.body;
    this.faces = dressed.faces;
    this.materials = dressed.materials;
    this.root.add(this.body);
    // Off the set until the first frame places him.
    this.root.position.y = 40;

    const bone = (name: string) => boneNamed(this.body, name);
    this.bones = findBones(this.body);
    this.hold = untwist(this.bones);
    this.sparking = SPARKING.map(bone).filter(b => b !== undefined);

    this.mixer = new THREE.AnimationMixer(this.body);
    this.clips = actions(this.mixer, gltf, this.bones.head?.name);
    if (this.clips.walk)
      this.stride =
        measureStride(this.mixer, this.clips.walk, this.body) || this.stride;
    this.start();
  }

  private start() {
    const { idle, walk, jump, death } = this.clips;
    if (this.scene === "lost") {
      idle?.play();
      // The walk is scrubbed by the distance he covers, never by the clock.
      if (walk) {
        walk.timeScale = 0;
        walk.play();
      }
      return;
    }
    if (!death) return;
    death.setLoop(THREE.LoopOnce, 1);
    death.clampWhenFinished = true;
    if (this.reduced) {
      death.play();
      death.time = death.getClip().duration;
    } else if (jump) {
      // In the air he holds the jump's tucked frame.
      jump.timeScale = 0;
      jump.time = 0.35;
      jump.play();
    }
  }

  step(delta: number) {
    const dt = this.ready ? Math.min(delta, 1 / 30) : 0;
    this.t += dt;
    if (this.reduced) this.still();
    else if (this.scene === "lost") this.lost(dt);
    else this.crash(dt);
  }

  /** Reduced motion: the last pose of the scene, held. */
  private still() {
    this.root.position.set(0, FLOOR_Y, 0);
    this.root.rotation.y = 0;
    this.clips.walk?.setEffectiveWeight(0);
    this.hold.undo();
    this.mixer.update(0);
    this.hold.keep();
    if (this.scene !== "lost") return;
    const beat = perform(this.bones, this.body, 0);
    setBrows(this.faces, beat.surprise, beat.worry);
  }

  private lost(dt: number) {
    const { idle, walk } = this.clips;
    const cycle = walk?.getClip().duration ?? 1;
    // A brisk walk: the clip a little quicker, the feet still planted (the legs follow the ground covered).
    const speed = (BRISK * this.stride) / cycle;
    // He leaves the way a man would: back across the room and out past the right edge of the frame.
    if (!this.from) this.from = rightEdge(DEPTH) + OUTSIDE;
    const sx = this.from;
    const d = Math.hypot(sx, DEPTH);
    const u = this.t;
    // He turns to leave as the shrug settles, not after it.
    const out = u - PERFORMANCE + 0.5;
    if (out > walkTime(d, speed) + STEP_OFF) {
      // Gone: the room stays empty.
      this.root.visible = false;
      return;
    }
    // On his mark from the first frame, facing us; leaving, he turns as he steps off.
    const leaving = out >= 0;
    const { x, pace } = leaving
      ? walkOut(out - STEP_OFF, d, speed)
      : { x: 0, pace: 0 };
    const settle = 1 - THREE.MathUtils.smoothstep(out, 0, 0.6);
    const heading =
      Math.atan2(sx, DEPTH) * THREE.MathUtils.smoothstep(out, 0, 1.2);
    this.root.position.set((sx * x) / d, FLOOR_Y, (DEPTH * x) / d);
    this.root.rotation.y = heading;
    // The legs follow the ground covered, never the clock: each foot stays planted for its step.
    if (walk) {
      walk.setEffectiveWeight(pace);
      walk.time = ((x / this.stride) % 1) * cycle;
    }
    idle?.setEffectiveWeight(1 - pace);
    this.hold.undo();
    this.mixer.update(dt);
    this.hold.keep();
    const beat = perform(this.bones, this.body, u);
    setBrows(this.faces, beat.surprise * settle, beat.worry * settle);
  }

  private crash(dt: number) {
    const f = this.fall;
    if (this.landed < 0) {
      // He drops in from above the frame, a touch off balance.
      if (this.t < CUE) f.y = frame.top + 1 - FLOOR_Y;
      else {
        f.v += GRAVITY * dt;
        f.y -= f.v * dt;
      }
      this.root.rotation.z = 0.08 * Math.sin(this.t * 3);
      // Above the frame he is not on the set yet: no shadow on the floor ahead of him.
      this.root.visible = FLOOR_Y + f.y < frame.top;
      if (f.y <= 0) this.land();
    }
    this.root.position.set(0, FLOOR_Y + f.y, 0);
    this.mixer.update(dt);
    if (this.landed >= 0 && this.t - this.landed > 0.8) this.smoulder();
    this.sparks.step(dt);
  }

  private land() {
    this.fall.y = 0;
    this.landed = this.t;
    this.root.rotation.z = 0;
    frame.shake = 1;
    this.sparks.burst(at.set(0, FLOOR_Y + 1, 0), 60);
    const { jump, death } = this.clips;
    death?.reset().play();
    if (death && jump) death.crossFadeFrom(jump, 0.08, false);
  }

  /** The wreck shorts out in bursts. */
  private smoulder() {
    if (this.t > this.nextSpark && this.sparking.length) {
      const joint =
        this.sparking[Math.floor(Math.random() * this.sparking.length)];
      // Mostly crackles, now and then a big short-out.
      const big = Math.random() < 0.25;
      const n = big ? 40 + Math.random() * 30 : 10 + Math.random() * 16;
      this.sparks.burst(joint.getWorldPosition(at), n);
      this.nextSpark = this.t + (big ? 0.6 : 0.12) + Math.random() * 0.7;
    }
  }

  /** Frees his GPU resources only: Strict Mode unmounts and remounts the same actor, and a stopped mixer would leave him frozen in his rest pose. */
  dispose() {
    for (const m of this.materials) m.dispose();
    this.sparks.dispose();
  }
}
