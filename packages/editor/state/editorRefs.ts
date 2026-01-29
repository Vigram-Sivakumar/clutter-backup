/**
 * Editor Refs Registry - Central DOM reference management
 *
 * RULES:
 * - Only .block-content refs (contentEditable elements)
 * - Registered via ref callback
 * - Focus triggered by ref registration (not timing)
 * - Apple Notes model: ref-driven focus
 */

const blockRefs = new Map<string, HTMLDivElement>();
let pendingFocusBlockId: string | null = null;

export function registerBlockContent(
  blockId: string,
  el: HTMLDivElement | null
) {
  if (!el) {
    blockRefs.delete(blockId);
    return;
  }

  blockRefs.set(blockId, el);

  // 🔥 FOCUS WHEN READY (ref-driven, not timing-driven)
  if (pendingFocusBlockId === blockId) {
    pendingFocusBlockId = null;
    placeCaretAtStart(el);
  }
}

export function focusBlock(blockId: string) {
  const el = blockRefs.get(blockId);
  if (!el) {
    // 🔒 defer until ref exists
    pendingFocusBlockId = blockId;
    return;
  }
  placeCaretAtStart(el);
}

function placeCaretAtStart(el: HTMLDivElement) {
  el.focus();

  const selection = window.getSelection();
  if (!selection) return;

  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(true);

  selection.removeAllRanges();
  selection.addRange(range);
}

export function getBlockContentElement(blockId: string): HTMLDivElement | null {
  return blockRefs.get(blockId) || null;
}
