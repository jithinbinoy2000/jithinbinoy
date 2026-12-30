"use client";

import Image from "next/image";
import { useRef, type KeyboardEventHandler, type RefObject } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Clock3,
  Home,
  Mail,
  MapPin,
  X,
} from "lucide-react";
import { NavigationLink } from "@/components/navigation-loading";
import { SocialIcon } from "@/components/social-icon";
import { TechnologyList } from "@/components/technology-list";
import { profile } from "@/data/profile";
import { useAnimationEnabled } from "@/hooks/use-animation-enabled";
import type { ProfileCardDestination } from "@/hooks/use-profile-card";
import { experienceLabel } from "@/lib/experience";

// Aceternity Animated Modal entrance and Notch spring/stagger parameters.
// https://ui.aceternity.com/components/animated-modal
// https://ui.aceternity.com/components/notch
const cardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.5, rotateX: 40, y: 40 },
  visible: {
    opacity: 1,
    scale: 1,
    rotateX: 0,
    x: 0,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 260, damping: 15 },
  },
  exit: (destination: ProfileCardDestination) => ({
    opacity: 0,
    x: destination.x,
    y: destination.y,
    scale: destination.scale,
    rotateX: 10,
    filter: "blur(6px)",
    transition: { type: "spring", stiffness: 380, damping: 34 },
  }),
};

const contentVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045, delayChildren: 0.08 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: -10, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 420, damping: 30 },
  },
};

const iconLinkClass =
  "grid size-11 shrink-0 place-items-center rounded-full border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400 dark:border-neutral-700 dark:hover:bg-neutral-800";

type ProfileCardProps = {
  open: boolean;
  destination: ProfileCardDestination;
  dialogRef: RefObject<HTMLDialogElement | null>;
  cardRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onExitComplete: () => void;
  onKeyDown: KeyboardEventHandler<HTMLDialogElement>;
};

export function ProfileCard({
  open,
  destination,
  dialogRef,
  cardRef,
  onClose,
  onExitComplete,
  onKeyDown,
}: ProfileCardProps) {
  const animate = useAnimationEnabled();
  const backdropPress = useRef(false);

  return (
    <dialog
      ref={dialogRef}
      id="profile-card"
      aria-labelledby="profile-card-title"
      aria-describedby="profile-card-summary"
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-transparent p-0 text-neutral-800 outline-none backdrop:bg-transparent dark:text-neutral-200"
    >
      <AnimatePresence custom={destination} onExitComplete={onExitComplete}>
        {open && (
          <motion.div
            key="profile-card-overlay"
            initial={animate ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: animate ? 0.15 : 0 }}
            className="pointer-events-none fixed inset-0 bg-neutral-950/25 backdrop-blur-sm dark:bg-black/50"
          />
        )}
        {open && (
          <div
            key="profile-card-position"
            className="fixed inset-0 flex items-center justify-center p-4 perspective-[800px]"
            onPointerDown={(event) => {
              backdropPress.current = event.target === event.currentTarget;
            }}
            onClick={(event) => {
              if (backdropPress.current && event.target === event.currentTarget)
                onClose();
            }}
          >
            <motion.div
              ref={cardRef}
              variants={cardVariants}
              initial={animate ? "hidden" : false}
              animate="visible"
              exit={
                animate ? "exit" : { opacity: 0, transition: { duration: 0 } }
              }
              className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-(--shadow-aceternity) dark:border-neutral-700 dark:bg-neutral-900"
            >
              <button
                type="button"
                aria-label="Close profile card"
                onClick={onClose}
                className="absolute top-2 right-2 z-10 grid size-10 place-items-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-2 focus-visible:outline-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
              >
                <X size={16} aria-hidden="true" />
              </button>
              <motion.div
                variants={animate ? contentVariants : undefined}
                className="scrollbar-hidden min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6"
              >
                <motion.div
                  variants={animate ? itemVariants : undefined}
                  className="flex items-center gap-3 sm:gap-4"
                >
                  <Image
                    src={profile.image}
                    alt={profile.name}
                    width={80}
                    height={80}
                    sizes="80px"
                    loading="eager"
                    className="size-16 shrink-0 rounded-full object-cover object-[50%_25%] sm:size-20"
                  />
                  <div className="min-w-0 pr-4">
                    <h2
                      id="profile-card-title"
                      data-profile-title
                      tabIndex={-1}
                      className="text-xl font-semibold tracking-tight outline-none sm:text-2xl"
                    >
                      {profile.name}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      {profile.role}
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  variants={animate ? itemVariants : undefined}
                  className="mt-5 space-y-2.5 text-xs text-neutral-500 dark:text-neutral-400"
                >
                  <a
                    href={profile.currentWork.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-fit items-start gap-2 rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-neutral-400"
                  >
                    <BriefcaseBusiness
                      size={14}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0"
                    />
                    <span>
                      <span
                        className="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-500"
                        aria-hidden="true"
                      />
                      Currently a {profile.currentWork.role} at{" "}
                      {profile.currentWork.company}
                    </span>
                  </a>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <span className="inline-flex items-center gap-2">
                      <Clock3 size={14} aria-hidden="true" />
                      {experienceLabel(profile.professionalExperience)}{" "}
                      experience
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MapPin size={14} aria-hidden="true" />
                      {profile.location}
                    </span>
                  </div>
                </motion.div>

                <motion.p
                  variants={animate ? itemVariants : undefined}
                  id="profile-card-summary"
                  className="mt-5 text-sm leading-6 text-neutral-600 dark:text-neutral-300"
                >
                  {profile.summary}
                </motion.p>

                <motion.div
                  variants={animate ? itemVariants : undefined}
                  className="mt-4"
                >
                  <TechnologyList
                    technologies={profile.coreTechnologies}
                    label="Core technologies"
                  />
                </motion.div>

                <motion.div
                  variants={animate ? itemVariants : undefined}
                  className="mt-6 flex items-center gap-2"
                >
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-neutral-200 bg-neutral-100 px-4 text-sm text-neutral-700 transition-colors hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
                  >
                    <Mail size={16} aria-hidden="true" />
                    Email me
                  </a>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Jithin on GitHub"
                    title="GitHub"
                    className={iconLinkClass}
                  >
                    <SocialIcon name="github" />
                  </a>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Jithin on LinkedIn"
                    title="LinkedIn"
                    className={iconLinkClass}
                  >
                    <SocialIcon name="linkedin" />
                  </a>
                </motion.div>

                <motion.div
                  variants={animate ? itemVariants : undefined}
                  className="mt-4 flex items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400"
                >
                  <NavigationLink
                    href="/projects"
                    onClick={onClose}
                    className="inline-flex min-h-8 items-center gap-1 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-neutral-400"
                  >
                    View projects
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </NavigationLink>
                  <NavigationLink
                    href="/"
                    onClick={onClose}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-neutral-400"
                  >
                    <Home size={13} aria-hidden="true" />
                    Home
                  </NavigationLink>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
