import Image from "next/image";
import { Code2 } from "lucide-react";
import {
  technologyIcons,
  technologyIconClassName,
} from "@/data/technology-icons";

export function TechnologyList({
  technologies,
  label,
  size = "xs",
}: {
  technologies: readonly string[];
  label: string;
  size?: "xs" | "sm";
}) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {technologies.map((technology) => {
        const icon =
          technologyIcons[technology as keyof typeof technologyIcons];
        return (
          <li
            key={technology}
            className={`inline-flex max-w-full items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-100 px-2 py-1 font-normal dark:border-neutral-700 dark:bg-neutral-800 ${size === "sm" ? "text-sm leading-5 text-neutral-800 dark:text-neutral-200" : "text-xs leading-4 text-neutral-600 dark:text-neutral-300"}`}
          >
            {icon ? (
              <Image
                src={icon}
                alt=""
                width={16}
                height={16}
                className={technologyIconClassName(technology)}
              />
            ) : (
              <Code2 size={16} aria-hidden="true" className="shrink-0" />
            )}
            <span>{technology}</span>
          </li>
        );
      })}
    </ul>
  );
}
