export function Intro({
  title,
  description,
  children,
  actions,
}: {
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <>
      <div
        data-dropdown-boundary={actions ? "" : undefined}
        className={
          actions
            ? "flex items-center justify-between gap-2 px-4"
            : children
              ? "flex flex-col sm:flex-row sm:items-center"
              : undefined
        }
      >
        <h1
          data-reveal="blur"
          className={`${actions ? "min-w-0" : "px-4"} text-2xl font-bold tracking-tighter text-neutral-800 drop-shadow-lg md:text-4xl dark:text-neutral-200`}
        >
          {title}
        </h1>
        {children}
        {actions}
      </div>
      <h2
        data-reveal="blur"
        data-reveal-delay="70"
        className="max-w-lg px-4 pt-4 text-sm text-neutral-500 md:text-base"
      >
        {description}
      </h2>
    </>
  );
}
