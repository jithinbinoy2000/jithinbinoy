"use client";

import { useId, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { useDropdown } from "@/hooks/use-dropdown";
import { useAnimationEnabled } from "@/hooks/use-animation-enabled";

export type DropdownItem = {
  id: string;
  label: string;
  description?: string;
  icon: ReactNode;
  href?: string;
  onSelect?: () => void;
  selected?: boolean;
  closeOnSelect?: boolean;
};

export const dropdownTriggerClass =
  "inline-flex shrink-0 items-center justify-center gap-2 text-sm text-neutral-600 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/60 focus-visible:ring-offset-2 disabled:opacity-40 dark:text-neutral-300 dark:focus-visible:ring-offset-neutral-900";
export const dropdownIconTriggerClass =
  "size-8 rounded-full hover:bg-neutral-500/10";

// Shared, inline adaptation of Aceternity's public Notch interaction.
// Source: https://ui.aceternity.com/registry/notch.json
export function DropdownMenu({
  label,
  icon,
  items,
  iconOnly = false,
  align = "start",
  footer,
  disabled = false,
  defaultOpen = false,
  triggerLabel,
  compactTrigger = false,
}: {
  label: string;
  icon: ReactNode;
  items: DropdownItem[];
  iconOnly?: boolean;
  align?: "start" | "end";
  footer?: ReactNode;
  disabled?: boolean;
  defaultOpen?: boolean;
  triggerLabel?: ReactNode;
  compactTrigger?: boolean;
}) {
  const id = useId();
  const {
    open,
    setOpen,
    position,
    trigger: triggerRef,
    panel: panelRef,
    initialFocus: initialFocusRef,
    close,
  } = useDropdown(items.length, align, defaultOpen);
  const animate = useAnimationEnabled();

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const nodes = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ||
        [],
    );
    const current = nodes.indexOf(document.activeElement as HTMLElement);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? nodes.length - 1
          : event.key === "ArrowDown"
            ? (current + 1) % nodes.length
            : event.key === "ArrowUp"
              ? (current - 1 + nodes.length) % nodes.length
              : -1;
    if (next >= 0) {
      event.preventDefault();
      nodes[next]?.focus();
    } else if (event.key === "Tab") {
      event.preventDefault();
      const targets = Array.from(
        document.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, summary, [tabindex="0"]',
        ),
      ).filter(
        (el) =>
          el.getClientRects().length &&
          !panelRef.current?.contains(el) &&
          !el.closest("[inert]"),
      );
      const index = targets.indexOf(triggerRef.current!);
      close();
      (event.shiftKey ? triggerRef.current : targets[index + 1])?.focus();
    } else if (event.key.length === 1 && event.key !== " ") {
      const match = items.findIndex((item) =>
        item.label.toLowerCase().startsWith(event.key.toLowerCase()),
      );
      if (match >= 0) {
        event.preventDefault();
        nodes[match]?.focus();
      }
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        id={`${id}-trigger`}
        type="button"
        title={iconOnly ? label : undefined}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        disabled={disabled}
        onClick={() => {
          initialFocusRef.current = 0;
          setOpen(!open);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            initialFocusRef.current = event.key === "ArrowUp" ? -1 : 0;
            setOpen(true);
          }
        }}
        className={`${dropdownTriggerClass} ${iconOnly ? dropdownIconTriggerClass : `rounded-full border border-neutral-200 bg-white ${compactTrigger ? "px-3 sm:px-4" : "px-4"} py-2 shadow-(--shadow-aceternity) hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-900 dark:hover:bg-neutral-800`}`}
      >
        <span
          aria-hidden="true"
          className={`${compactTrigger && !iconOnly ? "hidden sm:grid" : "grid"} size-4 place-items-center`}
        >
          {icon}
        </span>
        {!iconOnly && (
          <>
            <span>{triggerLabel ?? label}</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
            />
          </>
        )}
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key={id}
                data-dropdown-panel
                ref={panelRef}
                initial={
                  animate
                    ? { opacity: 0, y: -6, scale: 0.97, filter: "blur(3px)" }
                    : false
                }
                animate={{
                  opacity: position ? 1 : 0,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                }}
                exit={
                  animate
                    ? { opacity: 0, y: -4, scale: 0.98, filter: "blur(2px)" }
                    : { opacity: 0 }
                }
                transition={{
                  duration: animate ? 0.18 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={
                  position
                    ? {
                        left: position.left,
                        top: position.top,
                        width: position.width,
                        maxHeight: position.maxHeight,
                        transformOrigin: position.above ? "bottom" : "top",
                      }
                    : { left: 0, top: 0, visibility: "hidden" }
                }
                className="scrollbar-hidden fixed z-[100] overflow-y-auto overscroll-contain rounded-2xl border border-neutral-200 bg-white p-1.5 text-sm shadow-xl supports-[backdrop-filter]:bg-white/95 supports-[backdrop-filter]:backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900 dark:supports-[backdrop-filter]:bg-neutral-900/95"
              >
                <div className="px-3 py-2 text-xs font-medium text-neutral-400">
                  {label}
                </div>
                <div
                  id={`${id}-menu`}
                  role="menu"
                  aria-labelledby={`${id}-trigger`}
                  onKeyDown={navigate}
                >
                  {items.map((item) => {
                    const props = {
                      tabIndex: -1,
                      role:
                        item.selected !== undefined
                          ? "menuitemradio"
                          : "menuitem",
                      "aria-checked": item.selected,
                      className: `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-neutral-600 outline-none transition-colors hover:bg-neutral-100 focus-visible:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:focus-visible:bg-neutral-800 ${item.selected ? "bg-neutral-100 dark:bg-neutral-800" : ""}`,
                      onClick: () => {
                        if (item.closeOnSelect !== false) close(true);
                        item.onSelect?.();
                      },
                    };
                    const content = (
                      <>
                        <span
                          aria-hidden="true"
                          className="grid size-4 shrink-0 place-items-center"
                        >
                          {item.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block">{item.label}</span>
                          {item.description && (
                            <span className="block truncate text-xs text-neutral-400">
                              {item.description}
                            </span>
                          )}
                        </span>
                        {item.selected && (
                          <Check size={14} aria-hidden="true" />
                        )}
                      </>
                    );
                    return item.href ? (
                      <a
                        key={item.id}
                        href={item.href}
                        target={
                          item.href.startsWith("https://")
                            ? "_blank"
                            : undefined
                        }
                        rel={
                          item.href.startsWith("https://")
                            ? "noopener noreferrer"
                            : undefined
                        }
                        {...props}
                      >
                        {content}
                      </a>
                    ) : (
                      <button key={item.id} type="button" {...props}>
                        {content}
                      </button>
                    );
                  })}
                </div>
                {footer && (
                  <div className="border-t border-neutral-100 px-3 py-2 text-xs text-neutral-500 dark:border-neutral-800">
                    {footer}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
