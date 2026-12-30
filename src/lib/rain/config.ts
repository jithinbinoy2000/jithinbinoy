/** All visual, loading and quality budgets for the isolated gutter effect. */
export const RAIN = {
  minimumGutter: 48,
  contentWidth: 896,
  idleTimeout: 2500,
  slowDelay: 9000,
  fadeSeconds: 1.5,
  step: 1 / 60,
  maxSteps: 4,
  capacity: 144,
  density: 1 / 18000,
  mergeFactor: 0.85,
  gridSize: 26,
  wetCell: 8,
  mistCell: 28,
  mistCoverage: 0.28,
  mistRadius: [0.4, 1.2],
  beadRadius: [1.5, 3.4],
  bigRadius: [4.8, 6.8],
  bigChance: 0.25,
  pinRadius: 3.7,
  frictionNoise: 0.55,
  gravity: 320,
  drag: 2.4,
  maxSpeed: 240,
  shape: {
    onsetSpeed: 3,
    responseSpeed: 28,
    stretch: 0.8,
    neck: 0.14,
    taper: 0.58,
  },
  dragReach: 16,
  clickReach: 10,
  dragThreshold: 4,
  splashCount: 5,
  splashLife: 1.1,
  runnerChance: 0.1,
  runnerMultiplier: 1.6,
  arrivals: 0.18,
  topChance: 0.75,
  trailSeconds: [6, 12],
  residueDistance: [90, 160],
  warmup: 1000,
  sampleFrames: 90,
  workBudget: 4,
  tiers: {
    high: { count: 36, fps: 60, scale: 1.5 },
    medium: { count: 24, fps: 30, scale: 1 },
    low: { count: 12, fps: 24, scale: 1 },
    static: { count: 12, fps: 0, scale: 1 },
  },
} as const;

export type RainTier = keyof typeof RAIN.tiers;
export type RainConnection = EventTarget & {
  saveData?: boolean;
  effectiveType?: string;
  rtt?: number;
  downlink?: number;
};
export function rainConnection() {
  return (navigator as Navigator & { connection?: RainConnection }).connection;
}
export function rainAllowed(width: number) {
  const network = rainConnection();
  return (
    typeof HTMLCanvasElement !== "undefined" &&
    typeof HTMLCanvasElement.prototype.getContext === "function" &&
    (width - RAIN.contentWidth) / 2 >= RAIN.minimumGutter &&
    !network?.saveData &&
    network?.effectiveType !== "2g" &&
    network?.effectiveType !== "slow-2g"
  );
}
export function slowRainConnection() {
  const network = rainConnection();
  return (
    network?.effectiveType === "3g" ||
    (network?.rtt ?? 0) > 350 ||
    (network?.downlink !== undefined && network.downlink < 1.5)
  );
}
export function startingTier(): RainTier {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  if (memory !== undefined && memory <= 2) return "low";
  if (
    (memory !== undefined && memory <= 4) ||
    navigator.hardwareConcurrency <= 4
  )
    return "medium";
  return "high";
}
