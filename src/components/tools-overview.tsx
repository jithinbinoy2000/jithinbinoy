import {
  ChevronDown,
  Cloud,
  Code2,
  Database,
  Laptop,
  Server,
} from "lucide-react";
import { TechnologyList } from "./technology-list";

type ToolCategory = {
  name: string;
  description: string;
  tags: readonly string[];
};
const categoryIcons = [Code2, Server, Database, Laptop, Cloud];
const categoryTitleClass =
  "text-base font-medium text-neutral-900 dark:text-neutral-100";
const descriptionClass =
  "text-sm leading-5 font-normal text-neutral-500 dark:text-neutral-400";
const surfaceClass = "overflow-hidden bg-white dark:bg-neutral-900";

export function ToolsOverview({
  categories,
}: {
  categories: readonly ToolCategory[];
}) {
  return (
    <div data-tools-overview className="mt-4">
      <div className={`hidden md:block ${surfaceClass}`}>
        <table
          aria-label="Tools I work with"
          className="w-full table-fixed border-collapse text-left text-sm leading-5"
        >
          <colgroup>
            <col className="w-48" />
            <col />
          </colgroup>
          <tbody>
            {categories.map((category, index) => {
              const Icon = categoryIcons[index];
              return (
                <tr
                  key={category.name}
                  className="transition-colors hover:bg-neutral-50/70 motion-reduce:transition-none dark:hover:bg-neutral-800/30"
                >
                  <th
                    scope="row"
                    className={`px-4 py-4 align-top ${categoryTitleClass}`}
                  >
                    <span className="flex items-start gap-2">
                      <Icon
                        size={16}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-neutral-400"
                      />
                      <span>{category.name}</span>
                    </span>
                  </th>
                  <td className="px-4 py-4 align-top">
                    <TechnologyList
                      size="sm"
                      technologies={category.tags}
                      label={`${category.name} technologies`}
                    />
                    <p className={`mt-2 max-w-lg ${descriptionClass}`}>
                      {category.description}
                    </p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div
        role="group"
        aria-label="Technology categories"
        className={`md:hidden ${surfaceClass}`}
      >
        {categories.map((category, index) => {
          const Icon = categoryIcons[index];
          return (
            <details
              key={category.name}
              name="portfolio-tools"
              open={index === 0}
              suppressHydrationWarning
              className="group/tool"
            >
              <summary
                className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 outline-none transition-colors hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400 [&::-webkit-details-marker]:hidden dark:hover:bg-neutral-800/40 ${categoryTitleClass}`}
              >
                <span className="flex items-center gap-2">
                  <Icon
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-neutral-400"
                  />
                  {category.name}
                </span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-neutral-400 transition-transform duration-200 group-open/tool:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <div className="px-4 pb-4">
                <TechnologyList
                  size="sm"
                  technologies={category.tags}
                  label={`${category.name} technologies`}
                />
                <p className={`mt-3 ${descriptionClass}`}>
                  {category.description}
                </p>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
