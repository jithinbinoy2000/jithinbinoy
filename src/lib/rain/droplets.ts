import { RAIN } from "./config";

export function hash(x: number, y: number, seed = 0) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ seed;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function noise(x: number, y: number, seed = 0) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const fx = x - ix,
    fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx),
    sy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, seed),
    b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed),
    d = hash(ix + 1, iy + 1, seed);
  return a + (b - a) * sx + (c - a + (d - c - b + a) * sx) * sy;
}

/** Respond at ordinary sliding speeds; held water and airborne spray stay round. */
export function dropletFlow(drops: Drops, index: number) {
  if (drops.held[index] || drops.ballistic[index] > 0) return 0;
  const speed = Math.max(0, drops.vy[index] - RAIN.shape.onsetSpeed);
  return 1 - Math.exp(-speed / RAIN.shape.responseSpeed);
}

/** Structure-of-arrays storage; simulation and GPU packing reuse these buffers. */
export class Drops {
  readonly x = new Float32Array(RAIN.capacity);
  readonly y = new Float32Array(RAIN.capacity);
  readonly r = new Float32Array(RAIN.capacity);
  readonly vx = new Float32Array(RAIN.capacity);
  readonly vy = new Float32Array(RAIN.capacity);
  readonly seed = new Float32Array(RAIN.capacity);
  readonly age = new Float32Array(RAIN.capacity);
  readonly residue = new Float32Array(RAIN.capacity);
  readonly runner = new Float32Array(RAIN.capacity);
  readonly side = new Uint8Array(RAIN.capacity);
  readonly alive = new Uint8Array(RAIN.capacity);
  readonly next = new Int32Array(RAIN.capacity);
  readonly id = new Uint32Array(RAIN.capacity);
  readonly held = new Uint8Array(RAIN.capacity);
  readonly ballistic = new Float32Array(RAIN.capacity);
  readonly life = new Float32Array(RAIN.capacity);
  private sequence = 0;
  count = 0;
  add(x: number, y: number, radius: number, side: number, initial = false) {
    if (this.count >= RAIN.capacity) return -1;
    const i = this.count++;
    this.id[i] = ++this.sequence;
    this.held[i] = 0;
    this.ballistic[i] = 0;
    this.life[i] =
      radius < 1.5 ? 10 + Math.random() * 6 : 55 + Math.random() * 45;
    this.x[i] = x;
    this.y[i] = y;
    this.r[i] = radius;
    this.side[i] = side;
    this.alive[i] = 1;
    this.vx[i] = this.vy[i] = 0;
    this.age[i] = initial ? 2 : 0;
    this.seed[i] = Math.random() * 10000;
    this.runner[i] =
      Math.random() < RAIN.runnerChance
        ? RAIN.runnerMultiplier
        : 0.6 + Math.random();
    this.residue[i] =
      RAIN.residueDistance[0] +
      Math.random() * (RAIN.residueDistance[1] - RAIN.residueDistance[0]);
    return i;
  }
  compact() {
    let target = 0;
    for (let i = 0; i < this.count; i++) {
      if (!this.alive[i]) continue;
      if (target !== i) {
        this.id[target] = this.id[i];
        this.held[target] = this.held[i];
        this.ballistic[target] = this.ballistic[i];
        this.life[target] = this.life[i];
        this.x[target] = this.x[i];
        this.y[target] = this.y[i];
        this.r[target] = this.r[i];
        this.vx[target] = this.vx[i];
        this.vy[target] = this.vy[i];
        this.seed[target] = this.seed[i];
        this.age[target] = this.age[i];
        this.residue[target] = this.residue[i];
        this.runner[target] = this.runner[i];
        this.side[target] = this.side[i];
        this.alive[target] = 1;
      }
      target++;
    }
    this.count = target;
  }
}
