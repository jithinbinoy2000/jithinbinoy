import Image from "next/image";
import { Mail } from "lucide-react";
import { profile } from "@/data/profile";
export function Footer() {
  return (
    <footer className="mx-auto flex max-w-4xl justify-between border-t border-neutral-100 bg-white px-10 py-3 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
      <p data-reveal="fade" className="text-xs">
        Built with love by{" "}
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          {profile.name}
        </a>
      </p>
      <div data-reveal="fade" className="flex items-center gap-4">
        <a aria-label="Email Jithin Binoy" href={`mailto:${profile.email}`}>
          <Mail size={16} />
        </a>
        <a
          aria-label="LinkedIn"
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image src="/icons/linkedin.svg" alt="" width={16} height={16} />
        </a>
        <a
          aria-label="GitHub"
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image src="/icons/github.svg" alt="" width={16} height={16} />
        </a>
      </div>
    </footer>
  );
}
