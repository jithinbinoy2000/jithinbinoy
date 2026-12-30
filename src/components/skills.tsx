import { portfolio } from "@/data/portfolio";
import { SectionHeading } from "./section-heading";
import { ToolsOverview } from "./tools-overview";

export function Skills() {
  return (
    <section className="my-10 border-y border-neutral-100 px-4 py-6 shadow-(--shadow-section) dark:border-neutral-800">
      <SectionHeading>Tools I work with</SectionHeading>
      <ToolsOverview categories={portfolio.skills} />
    </section>
  );
}
