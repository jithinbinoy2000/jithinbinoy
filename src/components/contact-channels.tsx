"use client";

import { Mail, MessageCircle } from "lucide-react";
import { profile } from "@/data/profile";
import { SocialIcon } from "./social-icon";
import { DropdownMenu } from "./ui/dropdown-menu";

export function ContactChannels() {
  return (
    <DropdownMenu
      label="Connect with me"
      align="end"
      triggerLabel={
        <>
          <span className="sm:hidden">Connect</span>
          <span className="hidden sm:inline">Connect with me</span>
        </>
      }
      compactTrigger
      icon={<MessageCircle size={16} />}
      items={[
        {
          id: "email",
          label: "Email",
          description: profile.email,
          icon: <Mail size={16} />,
          href: `mailto:${profile.email}`,
        },
        {
          id: "linkedin",
          label: "LinkedIn",
          description: "Professional profile",
          icon: <SocialIcon name="linkedin" />,
          href: profile.linkedin,
        },
        {
          id: "github",
          label: "GitHub",
          description: "Code and public projects",
          icon: <SocialIcon name="github" />,
          href: profile.github,
        },
      ]}
    />
  );
}
