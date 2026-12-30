"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { animationEnabled } from "@/hooks/use-animation-enabled";

type ProgressiveImageProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  frameClassName: string;
  className?: string;
  sizes?: string;
  srcSet?: string;
  href?: string;
  unoptimized?: boolean;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
};

export function ProgressiveImage(props: ProgressiveImageProps) {
  return <ImageFrame key={props.src} {...props} />;
}

function ImageFrame({
  src,
  alt,
  width,
  height,
  frameClassName,
  className = "",
  sizes,
  srcSet,
  href,
  unoptimized,
  loading = "lazy",
  fetchPriority,
}: ProgressiveImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  const loadedSource = useRef("");
  const imageRef = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth > 0) {
      loadedSource.current = image.currentSrc;
      setStatus("loaded");
    }
  }, []);

  function retrySource(value: string) {
    if (!attempt) return value;
    return `${value}${value.includes("?") ? "&" : "?"}retry=${attempt}`;
  }

  function loaded(image: HTMLImageElement) {
    setStatus("loaded");
    if (loadedSource.current === image.currentSrc) return;
    loadedSource.current = image.currentSrc;
    if (animationEnabled() && image.animate) {
      image.animate(
        [
          { opacity: 0.35, filter: "blur(3px)" },
          { opacity: 1, filter: "blur(0px)" },
        ],
        { duration: 300, easing: "ease-out" },
      );
    }
  }

  const image = (
    <Image
      key={attempt}
      ref={imageRef}
      src={retrySource(src)}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      loading={loading}
      fetchPriority={fetchPriority}
      unoptimized={unoptimized}
      onLoad={(event) => loaded(event.currentTarget)}
      onError={() => setStatus("error")}
      className={`relative z-10 block ${className} ${status === "error" ? "invisible" : ""}`}
    />
  );

  return (
    <div
      aria-busy={status === "loading"}
      data-image-state={status}
      className={`relative isolate ${frameClassName}`}
    >
      {status === "loading" && (
        <span
          data-image-skeleton
          aria-hidden="true"
          className="absolute inset-0 rounded-[inherit] bg-neutral-200 motion-safe:animate-pulse limited-motion:animate-none dark:bg-neutral-800"
        />
      )}
      {srcSet ? (
        <picture className="contents">
          <source
            srcSet={srcSet
              .split(",")
              .map((source) => {
                const [url, density] = source.trim().split(/\s+/);
                return `${retrySource(url)} ${density}`;
              })
              .join(", ")}
          />
          {image}
        </picture>
      ) : (
        image
      )}
      {href && status !== "error" && (
        <a
          href={href}
          target={href.startsWith("https://") ? "_blank" : undefined}
          rel={href.startsWith("https://") ? "noopener noreferrer" : undefined}
          aria-label={alt}
          className="absolute inset-0 z-20 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2"
        />
      )}
      {status === "error" && (
        <div
          role="group"
          aria-label={alt || "Image"}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-[inherit] bg-neutral-100 p-3 text-center text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
        >
          <span>Image unavailable</span>
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => {
              loadedSource.current = "";
              setStatus("loading");
              setAttempt((value) => value + 1);
            }}
            className="pointer-events-auto rounded-md border border-neutral-300 px-3 py-2 font-medium hover:bg-neutral-200 focus-visible:outline-2 dark:border-neutral-600 dark:hover:bg-neutral-700"
          >
            Retry image
          </button>
        </div>
      )}
    </div>
  );
}
