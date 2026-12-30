type CompanyLogoProps = {
  src: string;
  alt?: string;
  variant?: "wordmark" | "mark";
  className?: string;
};

// Viewports remove source padding and select the appropriate existing artwork.
// Original files are preserved; logos are never stretched to fit their frames.
const artwork: Record<
  string,
  {
    width: number;
    height: number;
    wordmark: string;
    mark: string;
    lightSrc?: string;
  }
> = {
  "/brands/rexav-official-white.svg": {
    width: 983,
    height: 203,
    wordmark: "0 0 983 203",
    mark: "0 0 203 203",
    lightSrc: "/brands/rexav-official-black.svg",
  },
  "/brands/stockeds.webp": {
    width: 256,
    height: 52,
    wordmark: "0 0 256 52",
    mark: "0 0 64 52",
  },
  "/brands/luminar.webp": {
    width: 500,
    height: 116,
    wordmark: "9 20 484 77",
    mark: "9 20 75 77",
  },
};

export function isCompanyLogo(src: string) {
  return Boolean(artwork[src]);
}

export function CompanyLogo({
  src,
  alt,
  variant = "wordmark",
  className = "",
}: CompanyLogoProps) {
  const asset = artwork[src];
  if (!asset) return null;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={asset[variant]}
      width={variant === "mark" ? 20 : 100}
      height={variant === "mark" ? 20 : 24}
      preserveAspectRatio="xMidYMid meet"
      role={alt ? "img" : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      focusable="false"
      data-company-logo={variant}
      className={`block shrink-0 overflow-hidden ${variant === "mark" ? "size-5" : "h-6 w-25"} ${className}`}
    >
      {asset.lightSrc ? (
        <>
          <image
            href={asset.lightSrc}
            width={asset.width}
            height={asset.height}
            className="dark:hidden"
          />
          <image
            href={src}
            width={asset.width}
            height={asset.height}
            className="hidden dark:block"
          />
        </>
      ) : (
        <image href={src} width={asset.width} height={asset.height} />
      )}
    </svg>
  );
}
