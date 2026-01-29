/**
 * Selection Store - Single source of truth for selection
 *
 * RULES:
 * - Block-scoped, not DOM-scoped
 * - No offsets yet
 * - One source of truth
 * - No DOM ranges
 * - No cursor math
 */

export type Selection =
  | { type: 'caret'; blockId: string }
  | { type: 'range'; from: string; to: string }
  | null;

let selection: Selection = null;

// Subscriber pattern for selection changes (used for placeholder logic)
type SelectionListener = () => void;
const listeners = new Set<SelectionListener>();

export function subscribe(listener: SelectionListener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifySelectionChange() {
  listeners.forEach((fn) => fn());
}

export function setCaret(blockId: string) {
  // 🔒 Idempotent: only update if selection actually changed
  if (selection?.type === 'caret' && selection.blockId === blockId) {
    return; // No change, no notification
  }
  selection = { type: 'caret', blockId };
  notifySelectionChange();
}

export function setRange(from: string, to: string) {
  // 🔒 Idempotent: only update if selection actually changed
  if (
    selection?.type === 'range' &&
    selection.from === from &&
    selection.to === to
  ) {
    return; // No change, no notification
  }
  selection = { type: 'range', from, to };
  notifySelectionChange();
}

export function getSelection() {
  return selection;
}

export function clearSelection() {
  if (selection === null) return; // Already null
  selection = null;
  notifySelectionChange();
}
