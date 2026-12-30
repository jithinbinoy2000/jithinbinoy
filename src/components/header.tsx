"use client";

import Image from "next/image";
import { NavigationLink as Link } from "@/components/navigation-loading";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeSelect } from "./theme-select";
import { ShareProfile } from "./share-profile";
import { ProfileCard } from "./profile-card";
import { profile } from "@/data/profile";
import { useProfileCard } from "@/hooks/use-profile-card";

const links = ["About", "Projects", "Blog", "Contact"];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  const menuSummary = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const profileCard = useProfileCard();

  useEffect(() => {
    function update() {
      setScrolled(window.scrollY > 50);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    function close(event: KeyboardEvent) {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menuSummary.current?.focus();
      }
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  function avatar(mobile = false) {
    return (
      <button
        type="button"
        data-profile-trigger
        aria-label="Open profile card"
        aria-haspopup="dialog"
        aria-controls="profile-card"
        aria-expanded={profileCard.open}
        onClick={(event) => {
          closeMenu();
          profileCard.show(event.currentTarget);
        }}
        className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400"
      >
        <span
          className={`relative block overflow-hidden rounded-full ${mobile ? "size-8" : "size-10"}`}
        >
          <Image
            src={profile.image}
            alt={profile.name}
            fill
            sizes="40px"
            loading="eager"
            className="object-cover object-[50%_25%]"
          />
        </span>
      </button>
    );
  }

  return (
    <header>
      <div className="fixed inset-x-0 top-0 z-50 mx-auto hidden max-w-4xl md:block">
        <nav
          aria-label="Desktop navigation"
          className={`mx-auto flex h-14 items-center justify-between bg-white/50 px-3 py-2 backdrop-blur-sm transition-all duration-300 motion-reduce:transition-none dark:bg-neutral-900/50 ${scrolled ? "w-[85%] translate-y-2.5 rounded-full shadow-(--shadow-aceternity)" : "w-[92%] rounded-none"}`}
        >
          <div className="flex items-center gap-2">
            {avatar()}
            <ShareProfile />
          </div>
          <div className="flex items-center">
            <ThemeSelect />
            {links.map((label) => (
              <Link
                key={label}
                href={`/${label.toLowerCase()}`}
                aria-current={
                  pathname === `/${label.toLowerCase()}` ? "page" : undefined
                }
                className="rounded-full px-2 py-1 text-sm hover:bg-neutral-100 focus-visible:outline-2 dark:hover:bg-neutral-800"
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 top-0 z-50 border-b border-neutral-100 bg-white md:hidden dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="relative flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            {avatar(true)}
            <ShareProfile />
          </div>
          <details ref={menu} className="group/menu" suppressHydrationWarning>
            <summary
              ref={menuSummary}
              aria-label="Toggle navigation"
              className="grid size-10 cursor-pointer list-none place-items-center rounded-md text-neutral-700 focus-visible:outline-2 [&::-webkit-details-marker]:hidden dark:text-neutral-200"
            >
              <Menu size={24} className="group-open/menu:hidden" />
              <X size={24} className="hidden group-open/menu:block" />
            </summary>
            <div
              data-reveal="fade"
              className="absolute inset-x-0 top-full flex flex-col gap-2 border-b border-neutral-100 bg-white px-4 pb-4 dark:border-neutral-800 dark:bg-neutral-900"
            >
              {links.map((label) => (
                <Link
                  key={label}
                  href={`/${label.toLowerCase()}`}
                  onClick={closeMenu}
                  aria-current={
                    pathname === `/${label.toLowerCase()}` ? "page" : undefined
                  }
                  className="rounded-md p-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  {label}
                </Link>
              ))}
              <div className="flex items-center justify-between p-2 text-sm">
                Appearance
                <ThemeSelect />
              </div>
            </div>
          </details>
        </div>
      </nav>
      <ProfileCard
        open={profileCard.open}
        destination={profileCard.destination}
        dialogRef={profileCard.dialog}
        cardRef={profileCard.card}
        onClose={profileCard.dismiss}
        onExitComplete={profileCard.finishClose}
        onKeyDown={profileCard.trapFocus}
      />
    </header>
  );
}
