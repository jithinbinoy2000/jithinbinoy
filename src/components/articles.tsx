import { NavigationLink as Link } from "@/components/navigation-loading";
import { portfolio } from "@/data/portfolio";
import { SectionHeading } from "./section-heading";

export function Articles({ all = false }: { all?: boolean }) {
  return (
    <section
      className={
        all
          ? "my-4 border-y border-neutral-100 px-4 py-6 shadow-(--shadow-section) dark:border-neutral-800"
          : "px-4 py-6"
      }
    >
      {!all && (
        <SectionHeading className="mb-4">
          Sharing knowledge as I learn
        </SectionHeading>
      )}
      <div className="flex flex-col gap-8">
        {(all ? portfolio.articles : portfolio.articles.slice(0, 3)).map(
          (article) => (
            <Link
              key={article.slug}
              data-reveal="blur"
              href={`/blog/${article.slug}`}
            >
              <div className="flex flex-col justify-between md:flex-row md:items-center">
                <h3 className="text-base font-bold tracking-tight text-neutral-800 dark:text-neutral-200">
                  {article.title}
                </h3>
                <p className="shrink-0 text-sm text-neutral-500">
                  {article.date}
                </p>
              </div>
              <p className="max-w-lg pt-2 text-sm text-neutral-500">
                {all ? article.excerpt : article.homeExcerpt}
              </p>
            </Link>
          ),
        )}
      </div>
    </section>
  );
}
