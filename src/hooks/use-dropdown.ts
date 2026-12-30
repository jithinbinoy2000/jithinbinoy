"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

export function useDropdown(
  itemCount: number,
  align: "start" | "end",
  defaultOpen = false,
) {
  const [open, setOpen] = useState(defaultOpen);
  const [position, setPosition] = useState<{
    left: number;
    top: number;
    width: number;
    maxHeight: number;
    above: boolean;
  } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const initialFocus = useRef(0);
  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    const boundary = trigger.current?.closest<HTMLElement>(
      "[data-dropdown-boundary]",
    );
    function place() {
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect) return;
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        close();
        return;
      }
      // A menu beside a page heading stays inside that heading's content edges.
      // Header menus without an explicit boundary still use the viewport.
      const boundaryRect = boundary?.getBoundingClientRect();
      const padding = boundary ? getComputedStyle(boundary) : null;
      const leftEdge = Math.max(
        12,
        boundaryRect
          ? boundaryRect.left + parseFloat(padding!.paddingLeft)
          : 12,
      );
      const rightEdge = Math.min(
        window.innerWidth - 12,
        boundaryRect
          ? boundaryRect.right - parseFloat(padding!.paddingRight)
          : window.innerWidth - 12,
      );
      const width = Math.min(272, Math.max(0, rightEdge - leftEdge));
      const availableBelow = window.innerHeight - rect.bottom - 20;
      const estimatedHeight = Math.min(itemCount * 52 + 76, 460);
      const above =
        availableBelow < estimatedHeight && rect.top > availableBelow;
      const maxHeight = Math.max(
        100,
        Math.min(460, above ? rect.top - 20 : availableBelow),
      );
      const height = Math.min(
        panel.current?.scrollHeight || estimatedHeight,
        maxHeight,
      );
      setPosition({
        left: Math.max(
          leftEdge,
          Math.min(
            align === "end" ? rect.right - width : rect.left,
            rightEdge - width,
          ),
        ),
        top: above ? Math.max(12, rect.top - height - 8) : rect.bottom + 8,
        width,
        maxHeight,
        above,
      });
    }
    function dismiss(event: Event) {
      const target = event.target as Node;
      if (
        !trigger.current?.contains(target) &&
        !panel.current?.contains(target)
      )
        close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    }
    place();
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    if (panel.current) observer?.observe(panel.current);
    if (trigger.current) observer?.observe(trigger.current);
    if (boundary) observer?.observe(boundary);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape, true);
    const frame = requestAnimationFrame(() => {
      const items = panel.current?.querySelectorAll<HTMLElement>(
        '[role^="menuitem"]:not([aria-disabled="true"])',
      );
      items?.[
        initialFocus.current < 0 ? items.length - 1 : initialFocus.current
      ]?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape, true);
    };
  }, [open, align, itemCount, close]);

  return { open, setOpen, position, trigger, panel, initialFocus, close };
}
