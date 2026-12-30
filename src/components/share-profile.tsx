"use client";

import { useState, useSyncExternalStore } from "react";
import { Copy, Mail, Share2 } from "lucide-react";
import { configuredSiteUrl, profileShareUrl, shareCopy } from "@/lib/site";
import { SocialIcon } from "./social-icon";
import { copyText } from "@/lib/clipboard";
import {
  DropdownMenu,
  dropdownTriggerClass,
  dropdownIconTriggerClass,
  type DropdownItem,
} from "./ui/dropdown-menu";

const subscribe = () => () => {};

export function ShareProfile() {
  const url = useSyncExternalStore(subscribe, profileShareUrl, () =>
    configuredSiteUrl ? `${configuredSiteUrl}/` : "",
  );
  const nativeShare = useSyncExternalStore(
    subscribe,
    () => typeof navigator.share === "function",
    () => false,
  );
  const [status, setStatus] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [sharing, setSharing] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const message = encodeURIComponent(shareCopy.message);

  async function copy() {
    const copied = await copyText(url);
    setStatus(
      copied
        ? "Link copied. Ready to share."
        : "Select and copy the link below.",
    );
    setManualCopy(!copied);
  }

  async function share() {
    setSharing(true);
    try {
      await navigator.share({
        title: shareCopy.title,
        text: shareCopy.message,
        url,
      });
    } catch (error) {
      if (!(
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        error.name === "AbortError"
      )) {
        setStatus("Choose a platform or copy the link instead.");
        setFallback(true);
      }
    } finally {
      setSharing(false);
    }
  }

  const items: DropdownItem[] = [
    {
      id: "copy",
      label: "Copy portfolio link",
      icon: <Copy size={16} />,
      closeOnSelect: false,
      onSelect: () => {
        void copy();
      },
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      icon: <SocialIcon name="linkedin" />,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      icon: <SocialIcon name="whatsapp" />,
      href: `https://wa.me/?text=${message}%20${encodedUrl}`,
    },
    {
      id: "x",
      label: "X",
      icon: <SocialIcon name="x" />,
      href: `https://x.com/intent/tweet?text=${message}&url=${encodedUrl}`,
    },
    {
      id: "facebook",
      label: "Facebook",
      icon: <SocialIcon name="facebook" />,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      id: "telegram",
      label: "Telegram",
      icon: <SocialIcon name="telegram" />,
      href: `https://t.me/share/url?url=${encodedUrl}&text=${message}`,
    },
    {
      id: "email",
      label: "Email",
      icon: <Mail size={16} />,
      href: `mailto:?subject=${encodeURIComponent(shareCopy.title)}&body=${message}%0A%0A${encodedUrl}`,
    },
  ];
  if (nativeShare && !fallback)
    return (
      <button
        type="button"
        title="Share profile"
        aria-label="Share profile"
        aria-busy={sharing}
        disabled={sharing}
        onClick={() => {
          void share();
        }}
        className={`${dropdownTriggerClass} ${dropdownIconTriggerClass}`}
      >
        <Share2 size={15} aria-hidden="true" />
      </button>
    );

  return (
    <DropdownMenu
      label="Share profile"
      icon={<Share2 size={15} />}
      iconOnly
      align="start"
      items={items}
      defaultOpen={fallback}
      footer={
        status ? (
          <>
            <p role="status">{status}</p>
            {manualCopy && (
              <input
                aria-label="Portfolio link"
                readOnly
                value={url}
                onFocus={(event) => event.currentTarget.select()}
                className="mt-2 w-full rounded-md border border-neutral-200 bg-transparent px-2 py-1 outline-none focus-visible:ring-1 focus-visible:ring-neutral-400 dark:border-neutral-700"
              />
            )}
          </>
        ) : undefined
      }
    />
  );
}
