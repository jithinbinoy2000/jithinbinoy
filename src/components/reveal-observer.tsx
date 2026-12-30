"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAnimationEnabled } from "@/hooks/use-animation-enabled";

export function RevealObserver() {
  const pathname = usePathname();
  const enabled = useAnimationEnabled();
  const revealed = useRef(new WeakSet<Element>());
  const initialized = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? "full" : "limited";
    if (
      !enabled ||
      !("IntersectionObserver" in window) ||
      !Element.prototype.animate
    )
      return;

    const skipInitialViewport =
      !initialized.current && performance.now() > 1500;
    initialized.current = true;
    const initiallyVisible = new WeakSet<Element>();
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          observer.unobserve(element);
          if (revealed.current.has(element)) continue;
          revealed.current.add(element);
          if (
            element.contains(document.activeElement) ||
            initiallyVisible.has(element)
          )
            continue;

          const animation = element.animate(
            [
              {
                opacity: 0,
                filter:
                  element.dataset.reveal === "blur" ? "blur(5px)" : "blur(0px)",
                transform: "translateY(10px)",
              },
              { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
            ],
            {
              duration: 480,
              delay: Math.min(Number(element.dataset.revealDelay) || 0, 240),
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "backwards",
            },
          );
          animations.add(animation);
          animation.finished.then(
            () => animations.delete(animation),
            () => animations.delete(animation),
          );
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -16px 0px" },
    );

    function observe(root: ParentNode) {
      root.querySelectorAll("[data-reveal]").forEach((element) => {
        if (skipInitialViewport) {
          const rect = element.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0)
            initiallyVisible.add(element);
        }
        if (!revealed.current.has(element)) observer.observe(element);
      });
    }
    function revealFocused(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      for (const animation of animations) {
        const effect = animation.effect as KeyframeEffect | null;
        if (effect?.target?.contains(event.target)) animation.cancel();
      }
    }
    document.addEventListener("focusin", revealFocused);
    observe(document);
    // Streaming and client navigation can insert content after the route changes.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches("[data-reveal]") && !revealed.current.has(node))
            observer.observe(node);
          observe(node);
        }
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener("focusin", revealFocused);
      observer.disconnect();
      mutations.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, [enabled, pathname]);

  return null;
}
