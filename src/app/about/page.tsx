import { createPageMetadata } from "@/lib/metadata";
import Image from "next/image";
import { CircleCheck } from "lucide-react";
import { Intro } from "@/components/intro";
import { SectionHeading } from "@/components/section-heading";
import { ProjectGallery } from "@/components/project-gallery";
import { portfolio } from "@/data/portfolio";
import { profile } from "@/data/profile";
import { CompanyLogo, isCompanyLogo } from "@/components/company-logo";

const positions = [
  "top-10 left-0 rotate-[-5deg]",
  "top-40 left-[15%] rotate-[-7deg]",
  "top-5 left-[50%] rotate-[8deg]",
  "top-32 left-[85%] rotate-[10deg]",
  "top-20 right-[15%] rotate-[2deg]",
  "top-24 left-[25%] rotate-[-7deg]",
  "top-44 left-[55%] rotate-[5deg]",
  "top-12 left-[35%] rotate-[4deg]",
];

export const metadata = createPageMetadata({
  title: "About Jithin Binoy — Full-stack Developer",
  description: profile.about,
  path: "/about",
});

export default function AboutPage() {
  const cards = portfolio.projects.map((project, index) => ({
    name: project.name,
    image: project.image,
    imageAlt: project.imageAlt,
    imageClassName:
      "imageClassName" in project ? project.imageClassName : undefined,
    position: positions[index],
    href: project.href,
  }));
  return (
    <>
      <Intro title="About Me" description={profile.about} />
      <section className="px-4 py-6">
        <SectionHeading>A few things I’ve built</SectionHeading>
        <ProjectGallery cards={cards} />
      </section>
      <section className="my-6 border-y border-neutral-100 px-4 py-6 shadow-(--shadow-section) dark:border-neutral-800">
        <SectionHeading className="mb-10">
          Experience & education
        </SectionHeading>
        {portfolio.timeline.map((year) => (
          <div key={year.year} data-reveal="blur" className="mb-4">
            <h2 className="mb-2 w-fit rounded-md px-2 py-0.5 font-bold text-neutral-900 shadow-(--shadow-aceternity) dark:text-neutral-100">
              {year.year}
            </h2>
            <div className="flex flex-col gap-4">
              {year.items.map((item) => (
                <div key={item.title} className="pl-4">
                  <div className="flex items-start gap-2">
                    <CircleCheck
                      size={16}
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-neutral-500 dark:text-neutral-400"
                    />
                    <h3 className="min-w-0 text-neutral-600 dark:text-neutral-400">
                      {item.title}
                    </h3>
                  </div>
                  <p className="pt-1 pl-6 text-xs text-neutral-500 dark:text-neutral-400">
                    {item.period}
                  </p>
                  <p className="pt-1 pl-6 text-sm text-neutral-400 dark:text-neutral-500">
                    {item.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4 pl-6">
                    {item.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${link.label}`}
                        className="flex h-11 w-25 shrink-0 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500"
                      >
                        {isCompanyLogo(link.logo) ? (
                          <CompanyLogo
                            src={link.logo}
                            alt={link.label}
                            className={link.logoClassName}
                          />
                        ) : (
                          <Image
                            src={link.logo}
                            alt={link.label}
                            width={100}
                            height={24}
                            sizes="100px"
                            className={`h-6 w-25 shrink-0 object-contain object-left ${link.logoClassName}`}
                          />
                        )}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
