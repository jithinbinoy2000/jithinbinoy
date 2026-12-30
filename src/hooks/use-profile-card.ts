"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

const sessionKey = "portfolio.profile-introduction.dismissed";

export type ProfileCardDestination = {
  x: number;
  y: number;
  scale: number;
};

function visibleTrigger() {
  return Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-profile-trigger]"),
  ).find((element) => element.getClientRects().length > 0);
}

type ScrollLock = {
  overflow: string;
  x: number;
  y: number;
  pathname: string;
};

function restoreScrollPosition(lock: ScrollLock) {
  if (
    window.location.pathname === lock.pathname &&
    (window.scrollX !== lock.x || window.scrollY !== lock.y)
  ) {
    window.scrollTo({ left: lock.x, top: lock.y, behavior: "instant" });
  }
}

export function useProfileCard() {
  const [open, setOpen] = useState(false);
  const [destination, setDestination] = useState<ProfileCardDestination>({
    x: 0,
    y: -160,
    scale: 0.1,
  });
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const dismissed = useRef(false);
  const closing = useRef(false);
  const scrollLock = useRef<ScrollLock | null>(null);

  useLayoutEffect(() => {
    if (!open || !dialog.current || dialog.current.open) return;
    scrollLock.current = {
      overflow: document.body.style.overflow,
      x: window.scrollX,
      y: window.scrollY,
      pathname: window.location.pathname,
    };
    document.body.style.overflow = "hidden";
    dialog.current.showModal();
    dialog.current
      .querySelector<HTMLElement>("[data-profile-title]")
      ?.focus({ preventScroll: true });
    restoreScrollPosition(scrollLock.current);
  }, [open]);

  useEffect(
    () => () => {
      if (scrollLock.current) {
        document.body.style.overflow = scrollLock.current.overflow;
        restoreScrollPosition(scrollLock.current);
      }
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (sessionStorage.getItem(sessionKey)) return;
      } catch {
        // The introduction remains usable when browser storage is unavailable.
      }
      if (!dismissed.current) setOpen(true);
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  const show = useCallback((trigger: HTMLButtonElement) => {
    closing.current = false;
    restoreFocus.current = trigger;
    setOpen(true);
  }, []);

  const dismiss = useCallback(() => {
    if (!dialog.current?.open || closing.current) return;
    closing.current = true;
    dismissed.current = true;
    try {
      sessionStorage.setItem(sessionKey, "true");
    } catch {
      // Dismissal still works in private or storage-restricted browsers.
    }
    const target = visibleTrigger()?.getBoundingClientRect();
    const bounds = card.current?.getBoundingClientRect();
    if (target && bounds) {
      setDestination({
        x: target.left + target.width / 2 - bounds.left - bounds.width / 2,
        y: target.top + target.height / 2 - bounds.top - bounds.height / 2,
        scale: target.width / bounds.width,
      });
    }
    setOpen(false);
  }, []);

  const finishClose = useCallback(() => {
    dialog.current?.close();
    if (scrollLock.current) {
      document.body.style.overflow = scrollLock.current.overflow;
      restoreScrollPosition(scrollLock.current);
      scrollLock.current = null;
    }
    closing.current = false;
    const target = restoreFocus.current?.getClientRects().length
      ? restoreFocus.current
      : visibleTrigger();
    target?.focus({ preventScroll: true });
    restoreFocus.current = null;
  }, []);

  const trapFocus = useCallback((event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const element = dialog.current;
    if (!element) return;
    const targets = Array.from(
      element.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex="0"]',
      ),
    ).filter((target) => target.getClientRects().length > 0);
    if (!targets.length) return;
    // Keep links reachable even when Safari's default Tab behavior skips them.
    event.preventDefault();
    const current = targets.indexOf(document.activeElement as HTMLElement);
    const next = event.shiftKey
      ? current <= 0
        ? targets.length - 1
        : current - 1
      : (current + 1) % targets.length;
    targets[next].focus();
  }, []);

  return {
    open,
    show,
    dismiss,
    finishClose,
    trapFocus,
    destination,
    dialog,
    card,
  };
}
