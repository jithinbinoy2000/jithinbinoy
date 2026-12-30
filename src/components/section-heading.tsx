export function SectionHeading({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <h2
      className={`relative mt-4 w-fit max-w-lg text-sm font-normal text-neutral-800 md:text-base dark:text-neutral-300 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 scale-[1.04] bg-neutral-100 dark:bg-neutral-800"
      >
        <i className="absolute -top-px -left-px size-1 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        <i className="absolute -top-px -right-px size-1 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        <i className="absolute -bottom-px -left-px size-1 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        <i className="absolute -bottom-px -right-px size-1 rounded-full bg-neutral-200 dark:bg-neutral-700" />
      </span>
      {children
        .trim()
        .split(/\s+/)
        .map((word, index) => (
          <span
            key={index}
            data-reveal="blur"
            data-reveal-delay={index * 35}
            className="relative inline-block"
          >
            {word}
            {"\u00a0"}
          </span>
        ))}
    </h2>
  );
}
