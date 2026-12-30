"use client";

import { useSyncExternalStore } from "react";

type NetworkConnection = EventTarget & {
  saveData?: boolean;
  effectiveType?: string;
};

function connection() {
  return (navigator as Navigator & { connection?: NetworkConnection })
    .connection;
}

export function animationEnabled() {
  if (typeof window === "undefined") return false;
  const network = connection();
  return (
    !document.hidden &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !network?.saveData &&
    network?.effectiveType !== "slow-2g" &&
    network?.effectiveType !== "2g"
  );
}

function subscribe(onChange: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const network = connection();
  preference.addEventListener("change", onChange);
  network?.addEventListener("change", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    preference.removeEventListener("change", onChange);
    network?.removeEventListener("change", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

export function useAnimationEnabled() {
  return useSyncExternalStore(subscribe, animationEnabled, () => false);
}
