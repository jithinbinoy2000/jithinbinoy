import { isEditable, selectionLines } from "./geometry";

const svgNamespace = "http://www.w3.org/2000/svg";

/** A decoration only: native selection, copying and keyboard navigation are untouched. */
export function installSelectionUnderline() {
  const root = document.documentElement;
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("data-selection-overlay", "");
  svg.setAttribute(
    "class",
    "pointer-events-none fixed inset-0 z-[200] h-full w-full overflow-hidden fill-none select-none forced-colors:hidden",
  );
  const paths: SVGPathElement[] = [];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const forcedColors = matchMedia("(forced-colors: active)");
  let frame = 0;
  let disposed = false;
  document.body.append(svg);

  function clear() {
    delete root.dataset.selectionUnderline;
    svg.replaceChildren();
    paths.length = 0;
  }
  function draw() {
    frame = 0;
    if (disposed) return;
    const selection = document.getSelection();
    if (
      forcedColors.matches ||
      !selection ||
      selection.isCollapsed ||
      isEditable(document.activeElement)
    ) {
      clear();
      return;
    }
    const anchor = selection.anchorNode;
    const element =
      anchor?.nodeType === Node.ELEMENT_NODE
        ? (anchor as Element)
        : anchor?.parentElement;
    // Native dialogs paint above body overlays, regardless of their z-index.
    const parent = element?.closest("dialog[open]") ?? document.body;
    if (svg.parentElement !== parent) parent.append(svg);
    const viewport = svg.getBoundingClientRect();
    const lines = selectionLines(selection, viewport);
    if (!lines?.length || !viewport.width || !viewport.height) {
      clear();
      return;
    }
    const entering = !root.hasAttribute("data-selection-underline");
    svg.setAttribute("viewBox", `0 0 ${viewport.width} ${viewport.height}`);
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      let path = paths[index];
      if (!path) {
        path = document.createElementNS(svgNamespace, "path");
        path.setAttribute("stroke", "currentColor");
        path.setAttribute("stroke-linecap", "round");
        path.setAttribute("stroke-linejoin", "round");
        path.setAttribute("pathLength", "1");
        path.setAttribute("stroke-dasharray", "1");
        path.setAttribute("vector-effect", "non-scaling-stroke");
        svg.append(path);
        paths.push(path);
      }
      const x = line.left - viewport.left,
        width = line.right - line.left;
      const y = line.bottom - viewport.top + 0.75;
      path.removeAttribute("display");
      path.setAttribute("stroke", line.color);
      path.setAttribute(
        "stroke-width",
        String(Math.min(3.2, Math.max(1.8, line.height * 0.11))),
      );
      path.setAttribute(
        "d",
        `M ${x} ${y} C ${x + width * 0.28} ${y - 0.7}, ${x + width * 0.65} ${y + 0.7}, ${x + width} ${y - 0.2}`,
      );
      if (reducedMotion.matches)
        for (const animation of path.getAnimations()) animation.cancel();
      else if (entering && typeof path.animate === "function")
        path.animate([{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }], {
          duration: 160,
          easing: "ease-out",
        });
    }
    for (let index = lines.length; index < paths.length; index++)
      paths[index].setAttribute("display", "none");
    root.dataset.selectionUnderline = "";
  }
  function schedule() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }
  function pagehide() {
    cancelAnimationFrame(frame);
    frame = 0;
    clear();
  }
  document.addEventListener("selectionchange", schedule);
  document.addEventListener("scroll", schedule, {
    capture: true,
    passive: true,
  });
  document.addEventListener("focusin", schedule);
  document.addEventListener("focusout", schedule);
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("pagehide", pagehide);
  window.addEventListener("pageshow", schedule);
  window.visualViewport?.addEventListener("resize", schedule, {
    passive: true,
  });
  window.visualViewport?.addEventListener("scroll", schedule, {
    passive: true,
  });
  reducedMotion.addEventListener("change", schedule);
  forcedColors.addEventListener("change", schedule);
  const sizes = new ResizeObserver(schedule);
  sizes.observe(document.body);
  const theme = new MutationObserver(schedule);
  theme.observe(root, { attributes: true, attributeFilter: ["class"] });
  document.fonts?.addEventListener("loadingdone", schedule);
  schedule();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    clear();
    svg.remove();
    sizes.disconnect();
    theme.disconnect();
    document.removeEventListener("selectionchange", schedule);
    document.removeEventListener("scroll", schedule, true);
    document.removeEventListener("focusin", schedule);
    document.removeEventListener("focusout", schedule);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("pagehide", pagehide);
    window.removeEventListener("pageshow", schedule);
    window.visualViewport?.removeEventListener("resize", schedule);
    window.visualViewport?.removeEventListener("scroll", schedule);
    reducedMotion.removeEventListener("change", schedule);
    forcedColors.removeEventListener("change", schedule);
    document.fonts?.removeEventListener("loadingdone", schedule);
  };
}
