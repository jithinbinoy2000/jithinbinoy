import { CompanyLogo } from "./company-logo";
import { testimonials } from "@/data/testimonials";
import { HorizontalMarquee } from "./horizontal-marquee";
import { SectionHeading } from "./section-heading";

export function Testimonials() {
  return (
    <section className="my-4 px-4 py-4">
      <HorizontalMarquee
        label="Testimonials"
        heading={
          <SectionHeading className="mb-4">People love my work</SectionHeading>
        }
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
            inert={copy === 1 ? true : undefined}
            className={`flex ${copy === 1 ? "motion-reduce:hidden limited-motion:hidden" : ""}`}
          >
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="mx-4 flex h-50 w-60 flex-col justify-between gap-4 rounded-xl p-4 text-sm text-neutral-600 shadow-(--shadow-aceternity) dark:text-neutral-300"
              >
                <blockquote>{testimonial.quote}</blockquote>
                <figcaption className="text-neutral-500 dark:text-neutral-400">
                  <a
                    href={testimonial.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    <CompanyLogo
                      src={testimonial.logo}
                      variant="mark"
                      className={testimonial.logoClassName}
                    />
                    <span className="min-w-0">
                      <span className="block">{testimonial.name}</span>
                      <span className="block text-xs leading-4">
                        {testimonial.role} · {testimonial.company}
                      </span>
                    </span>
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </HorizontalMarquee>
    </section>
  );
}
