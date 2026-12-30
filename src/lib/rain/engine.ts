import { RAIN, startingTier, type RainTier } from "./config";
import { createRainRenderer, type RainRenderer } from "./renderer";
import { RainSimulation } from "./simulation";
import { attachRainInteraction } from "./interaction";

const tierOrder: RainTier[] = ["high", "medium", "low", "static"];
let sessionTier: RainTier = "high";
let sessionSoftware = false;
function rememberTier(tier: RainTier) {
  if (tierOrder.indexOf(tier) > tierOrder.indexOf(sessionTier))
    sessionTier = tier;
}

/** One lifetime, one simulation, one frame loop and at most one WebGL context. */
export function mountRain(host: HTMLDivElement) {
  let canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 h-full w-full";
  canvas.dataset.rainSurface = "";
  host.append(canvas);
  let tier = startingTier();
  if (tierOrder.indexOf(sessionTier) > tierOrder.indexOf(tier))
    tier = sessionTier;
  let renderer: RainRenderer | null = createRainRenderer(
    canvas,
    tier === "low" || sessionSoftware,
  );
  if (!renderer) {
    canvas.remove();
    canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    canvas.dataset.rainSurface = "";
    host.append(canvas);
    renderer = createRainRenderer(canvas, true);
  }
  let simulation: RainSimulation;
  let frame = 0,
    previous = 0,
    accumulator = 0,
    lastPaint = 0;
  let elapsed = 0,
    sampleCount = 0,
    sampleStart = 0,
    lastStats = 0;
  let losses = 0,
    disposed = false,
    width = 0,
    height = 0;
  let dark = document.documentElement.classList.contains("dark");
  const intervals = new Float32Array(RAIN.sampleFrames);
  const work = new Float32Array(RAIN.sampleFrames);
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const debug =
    process.env.NODE_ENV === "development" &&
    new URLSearchParams(location.search).has("rain-debug")
      ? document.createElement("output")
      : null;
  if (debug) {
    debug.className =
      "fixed bottom-2 left-2 z-50 rounded bg-neutral-950/80 px-2 py-1 font-mono text-[10px] text-white";
    host.append(debug);
  }
  function attachEvents() {
    canvas.addEventListener("webglcontextlost", contextLost);
    canvas.addEventListener("webglcontextrestored", contextRestored);
  }
  function removeEvents() {
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", contextRestored);
  }
  function scale() {
    return Math.min(devicePixelRatio || 1, RAIN.tiers[tier].scale);
  }
  function resize() {
    const bounds = host.getBoundingClientRect();
    const gutter = (bounds.width - RAIN.contentWidth) / 2;
    if (gutter < RAIN.minimumGutter) {
      pause();
      canvas.width = canvas.height = 0;
      return;
    }
    if (width === bounds.width && height === bounds.height && simulation)
      return;
    width = bounds.width;
    height = bounds.height;
    simulation = new RainSimulation(gutter, height, tier);
    try {
      renderer?.resize(width, height, scale(), simulation);
    } catch {
      fallback();
    }
    previous = lastPaint = 0;
    accumulator = 0;
    resume();
  }
  function fallback() {
    removeEvents();
    const old = canvas;
    canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    canvas.dataset.rainSurface = "";
    old.replaceWith(canvas);
    renderer?.dispose();
    renderer = createRainRenderer(canvas, true);
    tier = preference.matches || sessionTier === "static" ? "static" : "low";
    rememberTier(tier);
    simulation?.setTier(tier);
    renderer?.resize(width, height, 1, simulation);
    attachEvents();
  }
  function downgrade() {
    if (tier === "high") tier = "medium";
    else if (tier === "medium") {
      fallback();
    } else tier = "static";
    rememberTier(tier);
    simulation.setTier(tier);
    renderer?.resize(width, height, scale(), simulation);
    canvas.dataset.rainTier = tier;
    if (tier === "static") {
      canvas.dataset.rainFps = "0";
      if (debug)
        debug.textContent = `static · ${simulation.drops.count} drops · 0 fps`;
    }
    sampleCount = 0;
    sampleStart = performance.now();
  }
  function paint(now: number) {
    frame = 0;
    if (disposed || document.hidden || !renderer || !simulation) return;
    const interval = tier === "static" ? 0 : 1000 / RAIN.tiers[tier].fps;
    if (lastPaint && now < lastPaint - 0.25) {
      frame = requestAnimationFrame(paint);
      return;
    }
    const wall = previous ? now - previous : interval;
    const dt = previous
      ? Math.min((now - previous) / 1000, RAIN.step * RAIN.maxSteps)
      : 0;
    previous = now;
    lastPaint = (lastPaint || now) + interval;
    if (lastPaint < now) lastPaint = now + interval;
    const begin = performance.now();
    if (tier !== "static") {
      accumulator += dt;
      let steps = 0;
      while (accumulator >= RAIN.step && steps++ < RAIN.maxSteps) {
        simulation.step(RAIN.step);
        accumulator -= RAIN.step;
      }
    }
    elapsed += dt;
    renderer.draw(
      simulation,
      dark,
      tier === "static" ? 1 : Math.min(1, elapsed / RAIN.fadeSeconds),
    );
    const cost = performance.now() - begin;
    if (
      !lastStats ||
      now - lastStats > 500 ||
      canvas.dataset.rainTier !== tier
    ) {
      canvas.dataset.rainTier = tier;
      canvas.dataset.rainRenderer = renderer.kind;
      canvas.dataset.dropCount = String(simulation.drops.count);
      canvas.dataset.movingCount = String(simulation.moving);
      canvas.dataset.mergeCount = String(simulation.merges);
      canvas.dataset.shatterCount = String(simulation.shattered);
      canvas.dataset.collectCount = String(simulation.collected);
      canvas.dataset.heldDrop = String(simulation.heldId);
      canvas.dataset.rainWork = cost.toFixed(3);
      canvas.dataset.rainFps =
        tier === "static" ? "0" : String(Math.round(1000 / Math.max(wall, 1)));
      canvas.dataset.rainGutter = String(simulation.gutter);
      let wetCells = 0,
        markCells = 0;
      for (let i = 0; i < simulation.wet.length; i++) {
        if (simulation.wet[i] > 0.1) wetCells++;
        if (simulation.marks[i] > 0.1) markCells++;
      }
      canvas.dataset.rainWetCells = String(wetCells);
      canvas.dataset.rainMarkCells = String(markCells);
      if (debug)
        debug.textContent = `${tier} · ${simulation.drops.count} drops · ${tier === "static" ? 0 : Math.round(1000 / Math.max(wall, 1))} fps · ${cost.toFixed(2)} ms`;
      lastStats = now;
    }
    if (!sampleStart) sampleStart = now;
    if (tier !== "static" && now - sampleStart > RAIN.warmup) {
      intervals[sampleCount] = wall;
      work[sampleCount++] = cost;
      if (sampleCount === RAIN.sampleFrames) {
        intervals.sort();
        work.sort();
        canvas.dataset.rainWorkP75 =
          work[Math.floor(sampleCount * 0.75)].toFixed(3);
        canvas.dataset.rainFrameP75 =
          intervals[Math.floor(sampleCount * 0.75)].toFixed(2);
        if (
          intervals[Math.floor(sampleCount * 0.75)] >
            Math.max(20, interval * 1.25) ||
          work[Math.floor(sampleCount * 0.75)] > RAIN.workBudget
        )
          downgrade();
        else {
          sampleCount = 0;
          sampleStart = now;
        }
      }
    }
    if (tier !== "static") frame = requestAnimationFrame(paint);
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = lastPaint = 0;
    accumulator = 0;
  }
  function resume() {
    if (!disposed && !document.hidden && !frame && renderer && width)
      frame = requestAnimationFrame(paint);
  }
  function visibility() {
    if (document.hidden) pause();
    else resume();
  }
  function motion() {
    if (preference.matches) {
      tier = "static";
      rememberTier(tier);
      simulation?.setTier(tier);
      resume();
    }
  }
  function contextLost(event: Event) {
    event.preventDefault();
    pause();
    losses++;
    canvas.classList.add("invisible");
    if (losses > 1) {
      fallback();
      resume();
    }
  }
  function contextRestored() {
    renderer?.dispose();
    renderer = createRainRenderer(canvas);
    canvas.classList.remove("invisible");
    if (!renderer) fallback();
    else {
      if (tier === "high") tier = "medium";
      rememberTier(tier);
      simulation.setTier(tier);
      renderer.resize(width, height, scale(), simulation);
    }
    resume();
  }
  if (!renderer) {
    canvas.remove();
    debug?.remove();
    return () => {};
  }
  if (renderer.kind === "canvas") tier = preference.matches ? "static" : "low";
  else if (renderer.software) {
    sessionSoftware = true;
    tier = "static";
  } else if (!renderer.instanced && tier === "high") tier = "medium";
  if (tierOrder.indexOf(sessionTier) > tierOrder.indexOf(tier))
    tier = sessionTier;
  rememberTier(tier);
  attachEvents();
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  const themes = new MutationObserver(() => {
    dark = document.documentElement.classList.contains("dark");
    resume();
  });
  themes.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pageshow", resume);
  window.addEventListener("pagehide", pause);
  preference.addEventListener("change", motion);
  resize();
  const removeInteraction = attachRainInteraction(
    host,
    () => simulation,
    () => {
      lastStats = 0;
      resume();
    },
    () => tier !== "static",
  );
  return () => {
    removeInteraction();
    disposed = true;
    pause();
    removeEvents();
    sizes.disconnect();
    themes.disconnect();
    document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("pageshow", resume);
    window.removeEventListener("pagehide", pause);
    preference.removeEventListener("change", motion);
    canvas.remove();
    renderer?.dispose();
    debug?.remove();
  };
}
