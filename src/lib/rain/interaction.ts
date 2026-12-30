import { RAIN } from "./config";
import type { RainSimulation } from "./simulation";

/** Observe gutter gestures without adding a hit-test overlay or blocking links. */
export function attachRainInteraction(
  host: HTMLElement,
  getSimulation: () => RainSimulation,
  invalidate: () => void,
  animate: () => boolean,
) {
  let pointer = -1,
    side = -1,
    startX = 0,
    startY = 0,
    lastX = 0,
    lastY = 0;
  let dragging = false;
  const point = { x: 0, y: 0, side: -1 };
  function locate(event: PointerEvent) {
    const simulation = getSimulation();
    if (!simulation || event.clientY < 0 || event.clientY > simulation.height)
      return false;
    const width = host.clientWidth;
    point.y = event.clientY;
    if (event.clientX >= 0 && event.clientX < simulation.gutter) {
      point.x = event.clientX;
      point.side = 0;
      return true;
    }
    if (event.clientX > width - simulation.gutter && event.clientX <= width) {
      point.x = event.clientX - width + simulation.gutter;
      point.side = 1;
      return true;
    }
    return false;
  }
  function finish() {
    if (pointer === -1) return;
    getSimulation()?.release();
    pointer = -1;
    side = -1;
    dragging = false;
    invalidate();
  }
  function down(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary || pointer !== -1) return;
    if (
      event.target instanceof Element &&
      event.target.closest(
        "a,button,input,select,textarea,dialog,[role='button'],[contenteditable]",
      )
    )
      return;
    if (!locate(event)) return;
    pointer = event.pointerId;
    side = point.side;
    startX = lastX = point.x;
    startY = lastY = point.y;
  }
  function move(event: PointerEvent) {
    if (event.pointerId !== pointer) return;
    if (event.buttons === 0 || !locate(event) || point.side !== side) {
      finish();
      return;
    }
    if (
      !dragging &&
      Math.hypot(point.x - startX, point.y - startY) >= RAIN.dragThreshold
    )
      dragging = true;
    if (!dragging) return;
    getSimulation().gather(point.x, point.y, lastX, lastY, side);
    lastX = point.x;
    lastY = point.y;
    invalidate();
  }
  function up(event: PointerEvent) {
    if (event.pointerId !== pointer) return;
    if (!dragging && locate(event) && point.side === side)
      getSimulation().shatter(point.x, point.y, side, animate());
    finish();
  }
  function visibility() {
    if (document.hidden) finish();
  }
  window.addEventListener("pointerdown", down, { passive: true });
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerup", up, { passive: true });
  window.addEventListener("pointercancel", finish);
  window.addEventListener("blur", finish);
  document.addEventListener("visibilitychange", visibility);
  return () => {
    getSimulation()?.release();
    window.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", finish);
    window.removeEventListener("blur", finish);
    document.removeEventListener("visibilitychange", visibility);
  };
}
