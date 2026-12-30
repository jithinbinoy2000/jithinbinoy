"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useAnimationEnabled } from "@/hooks/use-animation-enabled";

export function HorizontalMarquee({
  heading,
  children,
  label,
}: {
  label: string;
  heading: React.ReactNode;
  children: React.ReactNode;
}) {
  const [paused, setPaused] = useState(false);
  const region = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!region.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(region.current);
    return () => observer.disconnect();
  }, []);
  const enabled = useAnimationEnabled();
  return (
    <>
      <div className="flex items-baseline justify-between gap-3">
        {heading}
        <button
          type="button"
          disabled={!enabled}
          aria-label={`${paused ? "Play" : "Pause"} ${label.toLowerCase()}`}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
          className="grid size-8 shrink-0 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100 focus-visible:outline-2 motion-reduce:hidden disabled:opacity-30 dark:hover:bg-neutral-800"
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
      <div
        ref={region}
        role="region"
        aria-label={`${label}, scroll to read more`}
        tabIndex={0}
        className="scrollbar-hidden group overflow-x-auto overscroll-x-contain focus-visible:outline-2 [mask-image:linear-gradient(to_right,transparent,white_10%,white_90%,transparent)]"
      >
        <div
          className={`flex w-max py-4 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] ${enabled ? "animate-marquee" : ""} ${paused || !visible ? "[animation-play-state:paused]" : ""}`}
        >
          {children}
        </div>
      </div>
    </>
  );
}
