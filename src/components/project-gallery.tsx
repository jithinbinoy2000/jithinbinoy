"use client";
import { ProgressiveImage } from "./progressive-image";
import { motion } from "motion/react";
import { useAnimationEnabled } from "@/hooks/use-animation-enabled";
import { useRef } from "react";
type ProjectPreview = {
  name: string;
  image: string;
  imageAlt?: string;
  imageClassName?: string;
  position?: string;
  href?: string | null;
};

export function ProjectGallery({
  cards,
}: {
  cards: readonly ProjectPreview[];
}) {
  const bounds = useRef<HTMLDivElement>(null);
  const reduced = !useAnimationEnabled();
  return (
    <div
      ref={bounds}
      className="relative flex min-h-120 w-full items-center justify-center overflow-clip perspective-[3000px]"
    >
      {cards.map((place) => (
        <motion.div
          key={place.image}
          drag
          dragConstraints={bounds}
          dragElastic={reduced ? 0 : 0.12}
          dragMomentum={!reduced}
          transition={{ duration: reduced ? 0 : 0.2 }}
          whileDrag={reduced ? undefined : { scale: 1.04, zIndex: 20 }}
          whileFocus={reduced ? { zIndex: 20 } : { zIndex: 20, scale: 1.02 }}
          tabIndex={0}
          aria-label={`${place.name} project preview, draggable. Use Tab to browse projects`}
          className={`absolute min-h-54 w-60 cursor-grab touch-none overflow-hidden rounded-md bg-neutral-100 p-2 shadow-2xl active:cursor-grabbing focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-neutral-900 ${place.position}`}
        >
          <ProgressiveImage
            src={place.image}
            alt={place.imageAlt ?? `${place.name} project preview`}
            width={320}
            height={160}
            sizes="240px"
            frameClassName="pointer-events-none relative z-10 h-40 w-full"
            className={`h-full w-full ${place.imageClassName ?? "object-cover"}`}
          />
          <h3 className="mt-4 text-center text-base font-bold text-neutral-700 dark:text-neutral-300">
            {place.href ? (
              <a
                href={place.href}
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={(event) => event.stopPropagation()}
                className="hover:underline underline-offset-4"
              >
                {place.name}
              </a>
            ) : (
              place.name
            )}
          </h3>
        </motion.div>
      ))}
    </div>
  );
}
