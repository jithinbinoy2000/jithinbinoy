"use client";

import Image from "next/image";
import { useState } from "react";
import { Code2 } from "lucide-react";
import {
  technologyIcons,
  technologyIconClassName,
} from "@/data/technology-icons";

export function TechTags({
  tags,
  experience = false,
}: {
  tags: readonly string[];
  experience?: boolean;
}) {
  const [active, setActive] = useState("");
  return (
    <div className={`flex flex-wrap ${experience ? "gap-2" : "gap-1"}`}>
      {tags.map((tag) => {
        const icon = technologyIcons[tag as keyof typeof technologyIcons];
        return (
          <button
            key={tag}
            type="button"
            aria-label={tag}
            aria-pressed={active === tag}
            onClick={() => setActive(active === tag ? "" : tag)}
            className="group/tag relative -mr-3 flex items-start rounded-full border border-neutral-200 bg-neutral-100 p-1 text-xs text-neutral-500 hover:z-10 focus-visible:z-10 dark:border-neutral-700 dark:bg-neutral-800"
          >
            {icon ? (
              <Image
                src={icon}
                alt=""
                width={16}
                height={16}
                className={technologyIconClassName(tag)}
              />
            ) : (
              <Code2 size={16} />
            )}
            <span
              className={`grid text-neutral-500 transition-[grid-template-columns] duration-300 group-hover/tag:grid-cols-[1fr] group-focus-visible/tag:grid-cols-[1fr] motion-reduce:transition-none dark:text-neutral-200 ${active === tag ? "grid-cols-[1fr]" : "grid-cols-[0fr]"}`}
            >
              <span className="overflow-hidden whitespace-nowrap">{tag}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
