/**
 * Navigation Store - Arrow key navigation
 *
 * RULES:
 * - No geometry
 * - Order = array order
 * - Block-semantic only
 */

import { blocks } from './blockStore';
import { getSelection, setCaret } from './selectionStore';

export function moveCaret(direction: 'up' | 'down') {
  const sel = getSelection();
  if (!sel || sel.type !== 'caret') return;

  const i = blocks.findIndex((b) => b.blockId === sel.blockId);
  if (i === -1) return;

  const next = direction === 'up' ? blocks[i - 1] : blocks[i + 1];
  if (next) {
    setCaret(next.blockId);

    // Focus the next block's content
    const element = document.querySelector(
      `[data-block-id="${next.blockId}"] .block-content`
    ) as HTMLElement;

    if (element) {
      element.focus();
    }
  }
}

export function handleArrowKey(key: 'ArrowUp' | 'ArrowDown') {
  if (key === 'ArrowUp') {
    moveCaret('up');
  } else if (key === 'ArrowDown') {
    moveCaret('down');
  }
}
