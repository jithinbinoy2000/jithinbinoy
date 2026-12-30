const editableSelector =
  'input, textarea, [contenteditable]:not([contenteditable="false"]), [role="textbox"]';
export const selectionLimit = 256;

type Bounds = { left: number; right: number; top: number; bottom: number };
export type SelectionLine = Bounds & { height: number; color: string };
export function isEditable(element: Element | null) {
  return !!element?.closest(editableSelector);
}

/** Text-node ranges avoid underlining images, whole containers or hidden cards. */
export function selectionLines(
  selection: Selection,
  viewport: Bounds,
): SelectionLine[] | null {
  const lines: SelectionLine[] = [];
  const clips = new Map<Element, Bounds | null>();
  let visited = 0;
  function clip(element: Element | null): Bounds | null {
    if (
      !element ||
      element === document.body ||
      element === document.documentElement
    )
      return viewport;
    if (clips.has(element)) return clips.get(element)!;
    const parent = clip(element.parentElement);
    const style = getComputedStyle(element);
    if (
      !parent ||
      style.display === "none" ||
      style.visibility !== "visible" ||
      Number(style.opacity) === 0
    ) {
      clips.set(element, null);
      return null;
    }
    let bounds = parent;
    const horizontal = /hidden|clip|auto|scroll/.test(style.overflowX);
    const vertical = /hidden|clip|auto|scroll/.test(style.overflowY);
    if (horizontal || vertical) {
      const box = element.getBoundingClientRect();
      bounds = {
        left: horizontal
          ? Math.max(parent.left, box.left + element.clientLeft)
          : parent.left,
        right: horizontal
          ? Math.min(
              parent.right,
              box.left + element.clientLeft + element.clientWidth,
            )
          : parent.right,
        top: vertical
          ? Math.max(parent.top, box.top + element.clientTop)
          : parent.top,
        bottom: vertical
          ? Math.min(
              parent.bottom,
              box.top + element.clientTop + element.clientHeight,
            )
          : parent.bottom,
      };
    }
    clips.set(element, bounds);
    return bounds;
  }
  for (let index = 0; index < selection.rangeCount; index++) {
    const range = selection.getRangeAt(index);
    if (
      !range.startContainer.isConnected ||
      isEditable(range.startContainer.parentElement) ||
      isEditable(range.endContainer.parentElement)
    )
      return null;
    const root = range.commonAncestorContainer;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null =
      root.nodeType === Node.TEXT_NODE ? root : walker.nextNode();
    while (node) {
      if (++visited > 2048) return null;
      if (node.textContent?.trim() && range.intersectsNode(node)) {
        const parent = node.parentElement;
        if (
          parent &&
          !parent.closest('script, style, svg, canvas, [aria-hidden="true"]') &&
          !isEditable(parent)
        ) {
          const bounds = clip(parent);
          if (bounds) {
            const fragment = document.createRange();
            fragment.selectNodeContents(node);
            if (node === range.startContainer)
              fragment.setStart(node, range.startOffset);
            if (node === range.endContainer)
              fragment.setEnd(node, range.endOffset);
            for (const rect of fragment.getClientRects()) {
              const left = Math.max(rect.left, bounds.left),
                right = Math.min(rect.right, bounds.right);
              // Do not leave a stray mark at a clipped or scrolled text baseline.
              if (
                right - left < 1 ||
                rect.height < 3 ||
                rect.bottom <= bounds.top + 1 ||
                rect.bottom + 2 > bounds.bottom
              )
                continue;
              const hit = document.elementFromPoint(
                (left + right) / 2,
                (Math.max(rect.top, bounds.top) + rect.bottom) / 2,
              );
              if (hit && !parent.contains(hit) && !hit.contains(parent))
                continue;
              lines.push({
                left,
                right,
                top: rect.top,
                bottom: rect.bottom,
                height: rect.height,
                color: getComputedStyle(parent).color,
              });
              if (lines.length > selectionLimit * 4) return null;
            }
          }
        }
      }
      node = walker.nextNode();
    }
  }
  lines.sort((a, b) => a.bottom - b.bottom || a.left - b.left);
  const merged: SelectionLine[] = [];
  for (const line of lines) {
    const previous = merged[merged.length - 1];
    if (
      previous &&
      previous.color === line.color &&
      Math.abs(previous.bottom - line.bottom) < 1.5 &&
      Math.abs(previous.height - line.height) < 3 &&
      line.left <= previous.right + Math.min(10, previous.height * 0.45) &&
      line.right >= previous.left - Math.min(10, previous.height * 0.45)
    ) {
      previous.left = Math.min(previous.left, line.left);
      previous.right = Math.max(previous.right, line.right);
    } else merged.push({ ...line });
    if (merged.length > selectionLimit) return null;
  }
  return merged;
}
