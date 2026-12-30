"use client";

import { useEffect, useRef } from "react";
import {
  RAIN,
  rainAllowed,
  rainConnection,
  slowRainConnection,
} from "@/lib/rain/config";

export function useEdgeRain() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    let loading = false;
    let timer = 0;
    let idle = 0;
    let dispose: (() => void) | undefined;
    const network = rainConnection();
    function eligible() {
      return rainAllowed(document.documentElement.clientWidth);
    }
    async function start() {
      if (cancelled || loading || dispose || !eligible() || document.hidden)
        return;
      loading = true;
      try {
        const { mountRain } = await import("@/lib/rain/engine");
        if (!cancelled && eligible() && !document.hidden)
          dispose = mountRain(element!);
      } catch {
        // Decoration must never interrupt the page if a deferred chunk fails.
      } finally {
        loading = false;
      }
    }
    function schedule() {
      clearTimeout(timer);
      if (idle) window.cancelIdleCallback?.(idle);
      if (!eligible()) {
        dispose?.();
        dispose = undefined;
        return;
      }
      if (dispose || document.readyState !== "complete") return;
      timer = window.setTimeout(
        () => {
          if (typeof window.requestIdleCallback === "function")
            idle = window.requestIdleCallback(() => void start(), {
              timeout: RAIN.idleTimeout,
            });
          else timer = window.setTimeout(() => void start(), 250);
        },
        slowRainConnection() ? RAIN.slowDelay : 200,
      );
    }
    function interact() {
      if (document.readyState === "complete" && slowRainConnection())
        void start();
    }
    window.addEventListener("load", schedule);
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("pointerdown", interact, { passive: true });
    window.addEventListener("keydown", interact);
    network?.addEventListener("change", schedule);
    schedule();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (idle) window.cancelIdleCallback?.(idle);
      dispose?.();
      window.removeEventListener("load", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("pointerdown", interact);
      window.removeEventListener("keydown", interact);
      network?.removeEventListener("change", schedule);
    };
  }, []);
  return host;
}
