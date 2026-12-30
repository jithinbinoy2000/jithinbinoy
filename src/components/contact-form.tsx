"use client";

import { profile } from "@/data/profile";
import { useState } from "react";
import { SectionHeading } from "./section-heading";
const buttonClass =
  "rounded-md border border-neutral-200 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-700 shadow-[0px_4px_8px_0px_var(--color-neutral-200)_inset] transition-colors hover:bg-neutral-200 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:shadow-[0px_4px_8px_0px_var(--color-neutral-700)_inset] dark:hover:bg-neutral-700 dark:hover:text-neutral-100";
const fieldClass =
  "rounded-md bg-white px-2 text-sm font-normal tracking-normal text-neutral-700 shadow-(--shadow-aceternity) focus:ring-2 focus:ring-neutral-300 focus:outline-none dark:bg-neutral-800 dark:text-neutral-200";
export function ContactForm({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState("");
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "");
    const name = String(data.get("name") || "");
    const message = String(data.get("message") || "");
    const body = compact
      ? `Please reply to ${email}.`
      : `${message}\n\n${name}\n${email}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Portfolio enquiry")}&body=${encodeURIComponent(body)}`;
    setStatus("Continue in your email app to send your message.");
  }
  if (compact)
    return (
      <section data-reveal="fade" className="my-4 px-4 py-6">
        <SectionHeading>Get in touch</SectionHeading>
        <p className="max-w-lg pt-4 text-sm text-neutral-500 md:text-base">
          {profile.contactIntro}
        </p>
        <form
          action={`mailto:${profile.email}`}
          method="post"
          encType="text/plain"
          onSubmit={submit}
          className="relative mt-4 max-w-lg"
        >
          <input
            required
            type="email"
            name="email"
            aria-label="Your email"
            placeholder="Your email"
            className="w-full rounded-lg bg-white px-4 py-3 pr-[130px] text-sm text-neutral-700 shadow-(--shadow-aceternity) focus:ring-2 focus:ring-neutral-300 focus:outline-none dark:bg-neutral-800 dark:text-neutral-200"
          />
          <button
            className={`absolute top-1/2 right-1 -translate-y-1/2 ${buttonClass}`}
          >
            Send Enquiry
          </button>
        </form>
        {status && (
          <p role="status" className="mt-2 text-sm text-neutral-500">
            {status}
          </p>
        )}
      </section>
    );
  return (
    <form
      action={`mailto:${profile.email}`}
      method="post"
      encType="text/plain"
      onSubmit={submit}
      className="mx-auto my-6 border-y border-neutral-100 px-4 py-12 shadow-(--shadow-section) dark:border-neutral-800"
    >
      <div className="mx-auto flex max-w-lg flex-col gap-5">
        <label
          data-reveal="fade"
          className="flex flex-col gap-2 text-sm font-medium tracking-tight text-neutral-600 dark:text-neutral-400"
        >
          Full name
          <input
            required
            name="name"
            autoComplete="name"
            placeholder="Your name"
            className={`${fieldClass} py-2`}
          />
        </label>
        <label
          data-reveal="fade"
          className="flex flex-col gap-2 text-sm font-medium tracking-tight text-neutral-600 dark:text-neutral-400"
        >
          Email Address
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={`${fieldClass} py-2`}
          />
        </label>
        <label
          data-reveal="fade"
          className="flex flex-col gap-2 text-sm font-medium tracking-tight text-neutral-600 dark:text-neutral-400"
        >
          Message
          <textarea
            required
            name="message"
            rows={5}
            placeholder="Tell me what you’re building."
            className={`resize-none ${fieldClass} py-1`}
          />
        </label>
        <button className={buttonClass}>Send message</button>
        {status && (
          <p role="status" className="text-sm text-neutral-500">
            {status}
          </p>
        )}
      </div>
    </form>
  );
}
