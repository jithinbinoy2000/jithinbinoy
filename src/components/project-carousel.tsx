"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { useAnimationEnabled } from "@/hooks/use-animation-enabled";

/** Native scrolling keeps touch gestures and the no-JavaScript fallback usable. */
export function ProjectCarousel({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [visible, setVisible] = useState(false);
  const [bounds, setBounds] = useState({ start: true, end: false });
  const enabled = useAnimationEnabled();

  const move = useCallback(
    (direction: number, loop = false) => {
      const element = track.current;
      if (!element) return;
      const width =
        element.firstElementChild?.getBoundingClientRect().width ??
        element.clientWidth;
      const atEnd =
        element.scrollLeft >= element.scrollWidth - element.clientWidth - 2;
      element.scrollTo({
        left: loop && atEnd ? 0 : element.scrollLeft + direction * (width + 16),
        behavior: enabled ? "smooth" : "instant",
      });
    },
    [enabled],
  );

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    function measure() {
      if (!element) return;
      setBounds({
        start: element.scrollLeft <= 2,
        end:
          element.scrollLeft >= element.scrollWidth - element.clientWidth - 2,
      });
    }
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    const visibility = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    visibility.observe(element);
    element.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      visibility.disconnect();
      element.removeEventListener("scroll", measure);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !visible || paused || interacting) return;
    const timer = window.setInterval(() => move(1, true), 5000);
    return () => window.clearInterval(timer);
  }, [enabled, visible, paused, interacting, move]);

  function finishDrag() {
    const element = track.current;
    const gesture = drag.current;
    if (element && gesture?.moved) {
      const width =
        element.firstElementChild?.getBoundingClientRect().width ??
        element.clientWidth;
      element.removeAttribute("data-dragging");
      element.scrollTo({
        left: Math.round(element.scrollLeft / (width + 16)) * (width + 16),
        behavior: enabled ? "smooth" : "instant",
      });
    }
    drag.current = null;
  }

  const arrowClass =
    "absolute top-[clamp(5rem,11vw,6.5rem)] z-20 grid size-8 -translate-y-1/2 place-items-center rounded-full border border-neutral-200/70 bg-white/85 text-neutral-600 shadow-sm backdrop-blur-md transition-colors hover:bg-neutral-100 focus-visible:outline-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-30 dark:border-neutral-700/70 dark:bg-neutral-900/85 dark:text-neutral-300 dark:hover:bg-neutral-800";

  return (
    <div
      className="relative"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={(event) => {
        if (!(event.target as HTMLElement).closest("[data-carousel-playback]"))
          setPaused(true);
      }}
    >
      <button
        type="button"
        aria-label="Previous project"
        aria-controls="project-carousel-track"
        disabled={bounds.start}
        onClick={() => {
          setPaused(true);
          move(-1);
        }}
        className={`${arrowClass} -left-2`}
      >
        <ArrowLeft size={14} />
      </button>
      <button
        type="button"
        aria-label="Next project"
        aria-controls="project-carousel-track"
        disabled={bounds.end}
        onClick={() => {
          setPaused(true);
          move(1);
        }}
        className={`${arrowClass} -right-2`}
      >
        <ArrowRight size={14} />
      </button>
      <div
        ref={track}
        id="project-carousel-track"
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        className="scrollbar-hidden flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain py-4 focus-visible:outline-neutral-500 focus-visible:outline-2 focus-visible:outline-offset-2 data-dragging:cursor-grabbing data-dragging:snap-none [@media(pointer:fine)]:cursor-grab [&>article]:w-full [&>article]:shrink-0 [&>article]:snap-start md:[&>article]:w-[calc((100%-2rem)/3)]"
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
            return;
          event.preventDefault();
          setPaused(true);
          if (event.key === "Home" || event.key === "End")
            event.currentTarget.scrollTo({
              left: event.key === "Home" ? 0 : event.currentTarget.scrollWidth,
              behavior: enabled ? "smooth" : "instant",
            });
          else move(event.key === "ArrowRight" ? 1 : -1);
        }}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          setPaused(true);
          suppressClick.current = false;
          if (
            event.pointerType !== "mouse" ||
            event.button !== 0 ||
            (event.target as HTMLElement).closest("button")
          )
            return;
          drag.current = {
            x: event.clientX,
            left: event.currentTarget.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(event) => {
          const gesture = drag.current;
          if (!gesture) return;
          const distance = event.clientX - gesture.x;
          if (!gesture.moved && Math.abs(distance) < 6) return;
          gesture.moved = true;
          suppressClick.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.setAttribute("data-dragging", "true");
          window.getSelection()?.removeAllRanges();
          event.currentTarget.scrollLeft = gesture.left - distance;
        }}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onClickCapture={(event) => {
          if (suppressClick.current) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}
      >
        {children}
      </div>
      <div className="absolute -top-7 right-16 flex items-center">
        <button
          data-carousel-playback
          type="button"
          aria-label={`${paused ? "Play" : "Pause"} project slideshow`}
          aria-pressed={paused}
          disabled={!enabled}
          onClick={() => setPaused((value) => !value)}
          className="grid size-7 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100 focus-visible:outline-neutral-500 focus-visible:outline-2 disabled:hidden dark:hover:bg-neutral-800"
        >
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>
      </div>
    </div>
  );
}
