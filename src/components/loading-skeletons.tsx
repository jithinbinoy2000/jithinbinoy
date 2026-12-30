function Skeleton({ className }: { className: string }) {
  return (
    <div
      className={`rounded-md bg-neutral-200 dark:bg-neutral-800 ${className}`}
    />
  );
}

function LoadingRegion({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" aria-label={label}>
      <span className="sr-only">{label}…</span>
      <div
        aria-hidden="true"
        className="motion-safe:animate-pulse limited-motion:animate-none"
      >
        {children}
      </div>
    </div>
  );
}

function IntroSkeleton() {
  return (
    <div className="px-4">
      <Skeleton className="h-8 w-48 md:h-10 md:w-64" />
      <Skeleton className="mt-4 h-4 w-full max-w-lg" />
      <Skeleton className="mt-2 h-4 w-3/4 max-w-sm" />
    </div>
  );
}

function ProjectGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="my-4 border-y border-neutral-100 px-4 py-6 dark:border-neutral-800">
      <Skeleton className="mt-4 h-6 w-40" />
      <div className="grid gap-4 py-4 md:grid-cols-3">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="mb-4">
            <Skeleton className="aspect-[64/45] w-full rounded-xl" />
            <Skeleton className="mt-6 h-6 w-36" />
            <Skeleton className="mt-2 h-4 w-4/5" />
            <Skeleton className="mt-2 h-4 w-3/4" />
            <Skeleton className="mt-3 h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ArticleListSkeleton() {
  return (
    <div className="space-y-8 px-4 py-6">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i}>
          <div className="flex flex-col justify-between gap-2 md:flex-row">
            <Skeleton className="h-6 w-3/4 max-w-md" />
            <Skeleton className="h-4 w-36" />
          </div>
          <Skeleton className="mt-3 h-4 w-full max-w-lg" />
          <Skeleton className="mt-2 h-4 w-4/5 max-w-sm" />
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <LoadingRegion label="Loading portfolio">
      <IntroSkeleton />
      <ProjectGridSkeleton />
      <ArticleListSkeleton />
    </LoadingRegion>
  );
}

export function ProjectsSkeleton() {
  return (
    <LoadingRegion label="Loading projects">
      <IntroSkeleton />
      <ProjectGridSkeleton count={6} />
    </LoadingRegion>
  );
}

export function BlogSkeleton() {
  return (
    <LoadingRegion label="Loading articles">
      <IntroSkeleton />
      <ArticleListSkeleton />
      <ArticleListSkeleton />
    </LoadingRegion>
  );
}

export function AboutSkeleton() {
  return (
    <LoadingRegion label="Loading about page">
      <IntroSkeleton />
      <div className="px-4 py-10">
        <Skeleton className="mb-4 h-6 w-44" />
        <Skeleton className="h-120 w-full rounded-xl" />
        <div className="mt-10 space-y-6">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i}>
              <Skeleton className="h-7 w-16" />
              <Skeleton className="mt-4 h-5 w-4/5" />
              <Skeleton className="mt-3 h-4 w-full" />
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}

export function ContactSkeleton() {
  return (
    <LoadingRegion label="Loading contact form">
      <IntroSkeleton />
      <div className="my-6 border-y border-neutral-100 px-4 py-12 dark:border-neutral-800">
        <div className="mx-auto max-w-lg space-y-5">
          {[0, 1].map((i) => (
            <div key={i}>
              <Skeleton className="mb-2 h-5 w-28" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-27 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </LoadingRegion>
  );
}

export function ArticleSkeleton() {
  return (
    <LoadingRegion label="Loading article">
      <div className="px-4">
        <Skeleton className="mx-auto mb-20 aspect-[2246/1308] max-h-96 w-full max-w-2xl rounded-2xl" />
        <div className="mx-auto max-w-lg">
          <Skeleton className="h-10 w-4/5" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="mt-6 space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}
