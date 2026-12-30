import { CompanyLogo } from "./company-logo";
import { portfolio } from "@/data/portfolio";
import { SectionHeading } from "./section-heading";
import { TechTags } from "./tech-tags";

export function Experience() {
  return (
    <section className="my-10 border-y border-neutral-100 px-4 py-6 shadow-(--shadow-section) dark:border-neutral-800">
      <SectionHeading>Where I’ve worked</SectionHeading>
      <div className="flex flex-col gap-6 py-10">
        {portfolio.experience.map((job) => (
          <article
            key={job.company}
            data-reveal="blur"
            className="flex flex-col justify-between md:flex-row md:items-start"
          >
            <div className="max-w-[80%]">
              <h3 className="font-medium text-neutral-900 dark:text-neutral-100">
                <a
                  href={job.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                >
                  {job.company}
                </a>
              </h3>
              <div className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center">
                <p className="text-sm text-neutral-800 dark:text-neutral-200">
                  {job.role}
                </p>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  {job.period}
                </p>
              </div>
              <p className="text-sm text-neutral-500">{job.description}</p>
              <div className="mt-4">
                <TechTags tags={job.tags} experience />
              </div>
            </div>
            <a
              href={job.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${job.company}`}
              className="hidden shrink-0 md:block"
            >
              <CompanyLogo
                src={job.logo}
                alt={job.company}
                className={job.logoClassName}
              />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
