import * as THREE from "three";

import { FLOOR_Y } from "./HeroLight";
import { PointLayer } from "./pointLayer";

const HOT = new THREE.Color("#ffe2a0");
const EMBER = new THREE.Color("#ff6a1a");
const tint = new THREE.Color();

/** Adds light without touching the canvas's alpha: on a see-through canvas, plain additive points would also stamp black discs. */
function glowOnly(material: THREE.Material) {
  material.blending = THREE.CustomBlending;
  material.blendSrc = THREE.SrcAlphaFactor;
  material.blendDst = THREE.OneFactor;
  material.blendSrcAlpha = THREE.ZeroFactor;
  material.blendDstAlpha = THREE.OneFactor;
}

/** Short-circuit sparks: a hot burst that falls, bounces once off the floor and cools to an ember. */
export class Sparks extends PointLayer {
  private vel: Float32Array;
  private life: Float32Array;
  private span: Float32Array;
  private next = 0;
  private readonly count: number;
  /** The orange flash of each burst, lighting the wreck and the floor. */
  readonly flash = new THREE.PointLight("#ff9a40", 0, 7, 2);

  constructor(count = 420) {
    super(count, 0.32);
    glowOnly(this.material);
    this.count = count;
    this.vel = new Float32Array(count * 3);
    this.life = new Float32Array(count);
    this.span = new Float32Array(count);
  }

  burst(at: THREE.Vector3, n: number) {
    this.flash.position.copy(at);
    this.flash.intensity = Math.max(this.flash.intensity, n * 0.5);
    for (let k = 0; k < n; k++) {
      const i = this.next;
      this.next = (this.next + 1) % this.count;
      const a = Math.random() * Math.PI * 2;
      const out = 1.5 + Math.random() * 3.5;
      this.pos.set([at.x, at.y, at.z], i * 3);
      this.vel.set(
        [Math.cos(a) * out, 3 + Math.random() * 5, Math.sin(a) * out],
        i * 3
      );
      this.span[i] = 0.45 + Math.random() * 0.7;
      this.life[i] = this.span[i];
    }
  }

  step(dt: number) {
    const { pos, col, vel, life, span } = this;
    this.flash.intensity *= Math.exp(-14 * dt);
    for (let i = 0; i < this.count; i++) {
      life[i] = Math.max(0, life[i] - dt);
      const left = span[i] ? life[i] / span[i] : 0;
      tint
        .copy(HOT)
        .lerp(EMBER, 1 - left)
        .multiplyScalar(left ** 0.7);
      col.set([tint.r, tint.g, tint.b], i * 3);
      if (life[i] === 0) continue;
      vel[i * 3 + 1] -= 14 * dt;
      for (let a = 0; a < 3; a++) pos[i * 3 + a] += vel[i * 3 + a] * dt;
      if (pos[i * 3 + 1] < FLOOR_Y && vel[i * 3 + 1] < 0) {
        pos[i * 3 + 1] = FLOOR_Y;
        vel[i * 3 + 1] *= -0.3;
        vel[i * 3] *= 0.5;
        vel[i * 3 + 2] *= 0.5;
      }
    }
    this.upload();
  }
}
