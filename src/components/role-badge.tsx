"use client";

import { useEffect, useRef, useState } from "react";
import { useAnimationEnabled } from "@/hooks/use-animation-enabled";
import { profile } from "@/data/profile";

export function RoleBadge() {
  const [index, setIndex] = useState(0);
  const label = useRef<HTMLSpanElement>(null);
  const enabled = useAnimationEnabled();

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % profile.roles.length),
      5000,
    );
    return () => clearInterval(timer);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !label.current?.animate) return;
    const animation = label.current.animate(
      [
        { opacity: 0, filter: "blur(4px)", transform: "translateX(8px)" },
        { opacity: 1, filter: "blur(0px)", transform: "translateX(0)" },
      ],
      { duration: 320, easing: "ease-out" },
    );
    return () => animation.cancel();
  }, [enabled, index]);

  return (
    <span className="order-first mx-4 mb-2 flex w-fit overflow-hidden rounded-md px-2 pb-0.5 text-sm whitespace-nowrap text-neutral-500 shadow-(--shadow-aceternity) sm:order-last sm:mx-0 sm:mb-0">
      <span ref={label}>{profile.roles[index]}</span>
    </span>
  );
}
