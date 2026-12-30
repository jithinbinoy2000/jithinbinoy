"use client";

import { useEdgeRain } from "@/hooks/use-edge-rain";

/** The GPU engine is deferred until the page has loaded and gone idle. */
export function EdgeRaindrops() {
  const host = useEdgeRain();
  return (
    <div
      ref={host}
      aria-hidden="true"
      data-edge-raindrops
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none"
    />
  );
}
