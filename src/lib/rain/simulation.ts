import { RAIN, type RainTier } from "./config";
import { Drops, noise } from "./droplets";

export class RainSimulation {
  readonly drops = new Drops();
  readonly wet: Float32Array;
  readonly wetPixels: Uint8Array;
  readonly marks: Float32Array;
  heldId = 0;
  shattered = 0;
  collected = 0;
  private readonly splashWeights = new Float32Array(RAIN.splashCount);
  readonly heads: Int32Array;
  readonly columns: number;
  readonly wetColumns: number;
  readonly wetRows: number;
  limit = 0;
  merges = 0;
  moving = 0;
  time = 0;
  arrival = -Math.log(1 - Math.random());
  constructor(
    readonly gutter: number,
    readonly height: number,
    tier: RainTier,
  ) {
    this.columns = Math.ceil(gutter / RAIN.gridSize);
    this.heads = new Int32Array(
      this.columns * Math.ceil(height / RAIN.gridSize) * 2,
    );
    this.wetColumns = Math.ceil(gutter / RAIN.wetCell);
    this.wetRows = Math.ceil(height / RAIN.wetCell);
    this.wet = new Float32Array(this.wetColumns * this.wetRows * 2);
    this.wetPixels = new Uint8Array(this.wet.length * 4);
    this.marks = new Float32Array(this.wet.length);
    this.setTier(tier);
    const perSide = Math.min(
      this.limit / 2 - 1,
      Math.round(gutter * height * RAIN.density),
    );
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < perSide; i++) this.spawn(side, true);
      // A few differently sized sliders among the pinned beads, never a lane.
      for (let i = 0; i < 1; i++)
        this.drops.add(
          Math.random() * gutter,
          Math.random() * height * 0.7,
          RAIN.bigRadius[0] +
            Math.random() * (RAIN.bigRadius[1] - RAIN.bigRadius[0]),
          side,
          true,
        );
    }
  }
  setTier(tier: RainTier) {
    this.limit = RAIN.tiers[tier].count * 2;
    let left = 0,
      right = 0;
    for (let i = 0; i < this.drops.count; i++) {
      const count = this.drops.side[i] === 0 ? ++left : ++right;
      if (count > this.limit / 2 && !this.drops.held[i])
        this.drops.alive[i] = 0;
    }
    this.drops.compact();
  }
  spawn(side: number, initial = false) {
    if (this.drops.count >= this.limit) {
      // Keep arrivals alive after residue has filled the pool. Retire one small
      // resting bead rather than allocating or letting the window freeze over.
      let victim = -1,
        age = -1;
      for (let i = 0; i < this.drops.count; i++) {
        if (
          this.drops.side[i] === side &&
          this.drops.vy[i] < 1 &&
          !this.drops.held[i] &&
          this.drops.r[i] < 4 &&
          this.drops.age[i] > age
        ) {
          victim = i;
          age = this.drops.age[i];
        }
      }
      if (victim < 0) return;
      this.drops.alive[victim] = 0;
      this.drops.compact();
    }
    const big = Math.random() < RAIN.bigChance;
    const x = Math.random() * this.gutter;
    const y =
      initial || Math.random() > RAIN.topChance
        ? Math.random() * this.height
        : -10;
    let radius = big
      ? RAIN.bigRadius[0] +
        Math.random() * (RAIN.bigRadius[1] - RAIN.bigRadius[0])
      : RAIN.beadRadius[0] +
        Math.pow(Math.random(), 2) * (RAIN.beadRadius[1] - RAIN.beadRadius[0]);
    if (initial) {
      const pin =
        RAIN.pinRadius * (0.7 + noise(x / 30, y / 30, 79) * RAIN.frictionNoise);
      radius = Math.min(radius, pin * 0.9);
    }
    this.drops.add(x, y, radius, side, initial);
    this.eraseMark(x, y, radius, side);
  }
  eraseMark(x: number, y: number, radius: number, side: number) {
    const reach = Math.ceil(radius / RAIN.wetCell) + 1;
    const cx = Math.floor(x / RAIN.wetCell),
      cy = Math.floor(y / RAIN.wetCell);
    for (
      let yy = Math.max(0, cy - reach);
      yy <= Math.min(this.wetRows - 1, cy + reach);
      yy++
    ) {
      for (
        let xx = Math.max(0, cx - reach);
        xx <= Math.min(this.wetColumns - 1, cx + reach);
        xx++
      ) {
        if (
          Math.hypot(
            (xx + 0.5) * RAIN.wetCell - x,
            (yy + 0.5) * RAIN.wetCell - y,
          ) <=
          radius + 3
        )
          this.marks[(side * this.wetRows + yy) * this.wetColumns + xx] = 0;
      }
    }
  }
  shatter(x: number, y: number, side: number, animate = true) {
    const d = this.drops;
    let hit = -1,
      nearest = Infinity;
    for (let i = 0; i < d.count; i++) {
      if (d.side[i] !== side || d.held[i] || d.ballistic[i] > 0) continue;
      const distance = Math.hypot(x - d.x[i], y - d.y[i]);
      if (distance < d.r[i] + RAIN.clickReach && distance < nearest) {
        hit = i;
        nearest = distance;
      }
    }
    if (hit < 0) return false;
    const px = d.x[hit],
      py = d.y[hit],
      mass = d.r[hit] ** 3;
    d.alive[hit] = 0;
    d.compact();
    this.wipe(px, py, px, py, Math.cbrt(mass) * 1.7, side, true);
    this.shattered++;
    if (!animate) return true;
    const count = Math.min(RAIN.splashCount, RAIN.capacity - d.count);
    let weight = 0;
    for (let i = 0; i < count; i++) {
      this.splashWeights[i] = 0.5 + Math.random();
      weight += this.splashWeights[i];
    }
    const phase = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const angle = phase + (i / count) * Math.PI * 2;
      const radius = Math.cbrt((mass * this.splashWeights[i]) / weight);
      const index = d.add(
        px + Math.cos(angle) * 2,
        py + Math.sin(angle) * 2,
        radius,
        side,
        true,
      );
      if (index < 0) break;
      d.vx[index] = Math.cos(angle) * (35 + Math.random() * 35);
      d.vy[index] = Math.sin(angle) * 55 - 22;
      d.ballistic[index] = RAIN.splashLife;
      d.age[index] = 0;
      d.life[index] = RAIN.splashLife;
    }
    return true;
  }
  gather(
    x: number,
    y: number,
    previousX: number,
    previousY: number,
    side: number,
  ) {
    const d = this.drops;
    let held = -1;
    for (let i = 0; i < d.count; i++) if (d.id[i] === this.heldId) held = i;
    let mass = held < 0 ? 0 : d.r[held] ** 3;
    const dx = x - previousX,
      dy = y - previousY,
      lengthSquared = dx * dx + dy * dy;
    for (let i = 0; i < d.count; i++) {
      if (!d.alive[i] || d.held[i] || d.side[i] !== side) continue;
      const t = lengthSquared
        ? Math.max(
            0,
            Math.min(
              1,
              ((d.x[i] - previousX) * dx + (d.y[i] - previousY) * dy) /
                lengthSquared,
            ),
          )
        : 0;
      if (
        Math.hypot(d.x[i] - previousX - t * dx, d.y[i] - previousY - t * dy) <=
        RAIN.dragReach + d.r[i]
      ) {
        mass += d.r[i] ** 3;
        d.alive[i] = 0;
        this.collected++;
      }
    }
    d.compact();
    held = -1;
    for (let i = 0; i < d.count; i++) if (d.id[i] === this.heldId) held = i;
    if (mass > 0) {
      if (held < 0) held = d.add(x, y, Math.cbrt(mass), side, true);
      if (held >= 0) {
        d.x[held] = x;
        d.y[held] = y;
        d.r[held] = Math.cbrt(mass);
        d.vx[held] = d.vy[held] = 0;
        d.held[held] = 1;
        this.heldId = d.id[held];
      }
    }
    this.wipe(x, y, previousX, previousY, RAIN.dragReach, side, true);
  }
  release() {
    const d = this.drops;
    for (let i = 0; i < d.count; i++) {
      if (d.id[i] !== this.heldId) continue;
      d.held[i] = 0;
      d.age[i] = 2;
      // Release from rest; gravity supplies the acceleration, not a cursor fling.
      d.vx[i] = d.vy[i] = 0;
    }
    this.heldId = 0;
  }
  wetIndex(x: number, y: number, side: number) {
    const col = Math.max(
      0,
      Math.min(this.wetColumns - 1, Math.floor(x / RAIN.wetCell)),
    );
    const row = Math.max(
      0,
      Math.min(this.wetRows - 1, Math.floor(y / RAIN.wetCell)),
    );
    return (side * this.wetRows + row) * this.wetColumns + col;
  }
  wipe(
    x: number,
    y: number,
    oldX: number,
    oldY: number,
    radius: number,
    side: number,
    mark = false,
  ) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x - oldX, y - oldY) / 3));
    const reach = Math.max(1, Math.ceil((radius * 0.8) / RAIN.wetCell));
    for (let s = 0; s <= steps; s++) {
      const px = oldX + ((x - oldX) * s) / steps,
        py = oldY + ((y - oldY) * s) / steps;
      const cx = Math.floor(px / RAIN.wetCell),
        cy = Math.floor(py / RAIN.wetCell);
      for (let yy = cy - reach; yy <= cy + reach; yy++)
        for (let xx = cx - reach; xx <= cx + reach; xx++) {
          if (xx < 0 || xx >= this.wetColumns || yy < 0 || yy >= this.wetRows)
            continue;
          const distance = Math.hypot(
            (xx + 0.5) * RAIN.wetCell - px,
            (yy + 0.5) * RAIN.wetCell - py,
          );
          const amount = Math.max(0, 1 - distance / (radius * 0.8 + 3));
          const index = (side * this.wetRows + yy) * this.wetColumns + xx;
          this.wet[index] = Math.max(this.wet[index], amount);
          if (mark) this.marks[index] = Math.max(this.marks[index], amount);
          else this.marks[index] *= 1 - amount;
        }
    }
  }
  cell(i: number) {
    const d = this.drops;
    const col = Math.max(
      0,
      Math.min(this.columns - 1, Math.floor(d.x[i] / RAIN.gridSize)),
    );
    const rows = this.heads.length / (2 * this.columns);
    const row = Math.max(
      0,
      Math.min(rows - 1, Math.floor(d.y[i] / RAIN.gridSize)),
    );
    return (d.side[i] * rows + row) * this.columns + col;
  }
  merge(a: number, b: number) {
    const d = this.drops;
    const ma = d.r[a] ** 3,
      mb = d.r[b] ** 3,
      mass = ma + mb;
    d.x[a] = (d.x[a] * ma + d.x[b] * mb) / mass;
    d.y[a] = (d.y[a] * ma + d.y[b] * mb) / mass;
    d.vx[a] = (d.vx[a] * ma + d.vx[b] * mb) / mass;
    d.vy[a] = (d.vy[a] * ma + d.vy[b] * mb) / mass;
    d.r[a] = Math.cbrt(mass);
    d.alive[b] = 0;
    this.merges++;
  }
  step(dt: number) {
    const d = this.drops;
    this.time += dt;
    this.moving = 0;
    for (let i = 0; i < this.wet.length; i++)
      this.wet[i] = Math.max(
        0,
        this.wet[i] -
          dt /
            (RAIN.trailSeconds[0] +
              (RAIN.trailSeconds[1] - RAIN.trailSeconds[0]) * ((i % 13) / 12)),
      );
    this.arrival -= dt * RAIN.arrivals * 2;
    while (this.arrival <= 0) {
      this.spawn(Math.random() < 0.5 ? 0 : 1);
      this.arrival += -Math.log(Math.max(0.0001, Math.random()));
    }
    const count = d.count;
    for (let i = 0; i < count; i++) {
      if (!d.alive[i] || d.held[i]) continue;
      d.age[i] += dt;
      const oldX = d.x[i],
        oldY = d.y[i];
      const wet = this.wet[this.wetIndex(oldX, oldY, d.side[i])];
      const friction = noise(oldX / 30, oldY / 30, 79);
      const pin =
        RAIN.pinRadius *
        (0.7 + friction * RAIN.frictionNoise) *
        (1 - wet * 0.3);
      const ballistic = d.ballistic[i] > 0;
      d.ballistic[i] = Math.max(0, d.ballistic[i] - dt);
      const released = d.r[i] > pin;
      if (ballistic) {
        d.vy[i] += RAIN.gravity * dt;
        d.vx[i] *= Math.exp(-dt * 1.4);
      } else if (released) {
        const grip = noise(oldX / 23 + d.seed[i], oldY / 27, 31);
        // Weight scales with volume; pinning is overcome by collected mass.
        const weight = Math.max(0.12, 1 - (pin / d.r[i]) ** 3);
        const stick = grip < 0.24 ? 0.22 : 0.65 + grip * 0.35;
        d.vy[i] += RAIN.gravity * weight * stick * d.runner[i] * dt;
        d.vy[i] *= Math.exp(-RAIN.drag * dt);
        const left = this.wet[this.wetIndex(oldX - 8, oldY + 8, d.side[i])];
        const right = this.wet[this.wetIndex(oldX + 8, oldY + 8, d.side[i])];
        const wander =
          (noise(oldX / 37 + d.seed[i], oldY / 47, 13) - 0.5) * 0.1 +
          (right - left) * 0.12;
        d.vx[i] += (wander * d.vy[i] - d.vx[i]) * Math.min(1, dt * 5);
      } else {
        const damping = Math.exp(-dt * 12);
        d.vx[i] *= damping;
        d.vy[i] = Math.max(0, d.vy[i] * damping);
        if (d.vy[i] < 0.3) d.vy[i] = 0;
      }
      d.x[i] = Math.max(0, Math.min(this.gutter, oldX + d.vx[i] * dt));
      d.y[i] += Math.min(RAIN.maxSpeed, d.vy[i]) * dt;
      if (d.vy[i] > 1 && !ballistic) {
        this.moving++;
        d.r[i] = Math.cbrt(
          d.r[i] ** 3 +
            (1 - wet) *
              Math.hypot(d.x[i] - oldX, d.y[i] - oldY) *
              d.r[i] *
              0.01,
        );
        this.wipe(d.x[i], d.y[i], oldX, oldY, d.r[i], d.side[i]);
        d.residue[i] -= Math.hypot(d.x[i] - oldX, d.y[i] - oldY);
        if (d.residue[i] < 0 && d.count < this.limit) {
          const radius = 0.6 + Math.random() * 0.8;
          d.add(oldX, oldY - d.r[i], radius, d.side[i]);
          d.r[i] = Math.cbrt(Math.max(1, d.r[i] ** 3 - radius ** 3));
          d.residue[i] =
            RAIN.residueDistance[0] +
            Math.random() * (RAIN.residueDistance[1] - RAIN.residueDistance[0]);
        }
      }
      if (d.y[i] > this.height + d.r[i] * 3 || d.age[i] > d.life[i])
        d.alive[i] = 0;
    }
    this.heads.fill(-1);
    const rows = this.heads.length / (this.columns * 2);
    for (let i = 0; i < d.count; i++) {
      if (!d.alive[i] || d.held[i] || d.ballistic[i] > 0) continue;
      const cell = this.cell(i),
        col = cell % this.columns,
        row = Math.floor(cell / this.columns) % rows;
      const reach = Math.max(1, Math.ceil((d.r[i] + 10) / RAIN.gridSize));
      for (
        let yy = Math.max(0, row - reach);
        yy <= Math.min(rows - 1, row + reach);
        yy++
      ) {
        for (
          let xx = Math.max(0, col - reach);
          xx <= Math.min(this.columns - 1, col + reach);
          xx++
        ) {
          let j = this.heads[(d.side[i] * rows + yy) * this.columns + xx];
          while (j >= 0) {
            if (
              d.alive[j] &&
              !d.held[j] &&
              d.ballistic[j] <= 0 &&
              Math.hypot(d.x[i] - d.x[j], d.y[i] - d.y[j]) <
                RAIN.mergeFactor * (d.r[i] + d.r[j])
            )
              this.merge(i, j);
            j = d.next[j];
          }
        }
      }
      d.next[i] = this.heads[cell];
      this.heads[cell] = i;
    }
    d.compact();
  }
  pixels() {
    for (let i = 0; i < this.wet.length; i++) {
      const value = Math.round(this.wet[i] * 255);
      this.wetPixels[i * 4] = value;
      this.wetPixels[i * 4 + 1] = Math.round(this.marks[i] * 255);
      this.wetPixels[i * 4 + 3] = 255;
    }
    return this.wetPixels;
  }
}
