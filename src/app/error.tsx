"use client";

import { NavigationLink as Link } from "@/components/navigation-loading";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight">
        Unable to load this page
      </h1>
      <p className="mt-3 max-w-md text-sm text-neutral-500">
        Check your connection and try again.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-neutral-100 px-4 py-2 text-sm shadow-(--shadow-aceternity) hover:bg-neutral-200 focus-visible:outline-2 dark:bg-neutral-800 dark:hover:bg-neutral-700"
        >
          Try again
        </button>
        <Link href="/" className="text-sm underline underline-offset-4">
          Back to home
        </Link>
      </div>
    </section>
  );
}
