export async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* Try the older browser fallback. */
    }
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.className = "fixed top-0 left-0 size-px opacity-0";
  const container =
    document.activeElement?.closest("[data-dropdown-panel]") || document.body;
  container.appendChild(field);
  const previous = document.activeElement as HTMLElement | null;
  field.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  field.remove();
  previous?.focus({ preventScroll: true });
  return copied;
}
