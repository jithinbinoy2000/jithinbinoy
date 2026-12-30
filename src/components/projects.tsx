import Image from "next/image";
import Link from "next/link";
import { ProjectCarousel } from "./project-carousel";
import { ProgressiveImage } from "./progressive-image";
import { projects } from "@/data/portfolio";
import { TechTags } from "./tech-tags";
import { SectionHeading } from "./section-heading";

export function Projects({ all = false }: { all?: boolean }) {
  const cards = projects.map((project, index) => (
    <article
      key={project.slug}
      data-reveal="blur"
      data-reveal-delay={(index % 3) * 65}
      className="group relative mb-4 rounded-2xl transition-shadow duration-300 hover:shadow-(--shadow-aceternity) focus-within:shadow-(--shadow-aceternity)"
    >
      <ProgressiveImage
        href={project.href ?? undefined}
        src={project.image}
        alt={project.imageAlt}
        width={640}
        height={450}
        sizes="(max-width:767px) 90vw, 300px"
        loading={index === 0 ? "eager" : "lazy"}
        fetchPriority={index === 0 ? "high" : "auto"}
        frameClassName="aspect-[64/45] w-full overflow-hidden rounded-xl"
        className={`h-full w-full ${"imageClassName" in project ? project.imageClassName : "object-cover"} transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none`}
      />
      <div className="flex flex-1 flex-col justify-between py-4 transition-all duration-300 group-hover:px-4 group-focus-within:px-4 motion-reduce:transition-none">
        <h3 className="mt-2 font-medium tracking-tight text-neutral-500 dark:text-neutral-200">
          {project.href ? (
            <a href={project.href} target="_blank" rel="noopener noreferrer">
              {project.name}
            </a>
          ) : (
            <span title={project.context}>{project.name}</span>
          )}
        </h3>
        <p className="mt-2 max-w-56 text-sm text-neutral-500 dark:text-neutral-400">
          {all ? project.description : project.homeDescription}
        </p>
        <div className="mt-2 flex max-w-56 items-center justify-between gap-2">
          <TechTags tags={project.tags} />
          {project.source && project.source !== project.href && (
            <a
              href={project.source}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.name} source`}
              className="shrink-0 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
            >
              <Image src="/icons/github.svg" alt="" width={16} height={16} />
            </a>
          )}
        </div>
      </div>
    </article>
  ));

  return (
    <section
      id="projects"
      className="my-4 border-y border-neutral-100 px-4 py-6 shadow-(--shadow-section) dark:border-neutral-800"
    >
      <div className="flex items-baseline justify-between gap-3">
        <SectionHeading>I love building things</SectionHeading>
        {!all && (
          <Link
            href="/projects"
            className="shrink-0 text-xs text-neutral-500 underline underline-offset-4 transition-colors hover:text-neutral-800 focus-visible:outline-2 dark:hover:text-neutral-200"
          >
            View all
          </Link>
        )}
      </div>
      {all ? (
        <div className="grid grid-cols-1 gap-4 py-4 md:grid-cols-3">
          {cards}
        </div>
      ) : (
        <ProjectCarousel>{cards}</ProjectCarousel>
      )}
    </section>
  );
}
