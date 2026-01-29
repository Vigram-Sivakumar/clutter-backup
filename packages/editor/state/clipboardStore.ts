/**
 * Clipboard Store - Copy/Cut/Paste for blocks
 *
 * RULES (LOCKED):
 * - Copy/Cut operate on block selection, not DOM ranges
 * - Plain text only (no HTML, no spans, no tokens yet)
 * - Order = block array order
 * - Line break = block boundary
 * - Deterministic behavior (matches Notion/Craft baseline)
 */

import { getSelection, setCaret } from './selectionStore';
import { getBlocksInRange } from './selectionUtils';
import {
  getBlockText,
  clearBlockText,
  setBlockText,
  removeBlocksInRange,
  createParagraphBlock,
  getNearestRemainingBlock,
} from './blockStore';

export function handleCopy(e: ClipboardEvent): boolean {
  const sel = getSelection();
  if (!sel) return false;

  let text = '';

  if (sel.type === 'caret') {
    text = getBlockText(sel.blockId);
  }

  if (sel.type === 'range') {
    const ids = getBlocksInRange(sel.from, sel.to);
    text = ids.map((id) => getBlockText(id)).join('\n');
  }

  e.clipboardData?.setData('text/plain', text);
  e.preventDefault();

  return true;
}

export function handleCut(e: ClipboardEvent): boolean {
  const didCopy = handleCopy(e);
  if (!didCopy) return false;

  const sel = getSelection();
  if (!sel) return false;

  if (sel.type === 'caret') {
    clearBlockText(sel.blockId);
  }

  if (sel.type === 'range') {
    const nearest = getNearestRemainingBlock(sel.from, sel.to);
    removeBlocksInRange(sel.from, sel.to);
    if (nearest) {
      setCaret(nearest);
    }
  }

  return true;
}

export function handlePaste(e: ClipboardEvent, blockId: string): boolean {
  const text = e.clipboardData?.getData('text/plain');
  if (!text) return false;

  e.preventDefault();

  const lines = text.split('\n');

  // First line replaces current block text
  setBlockText(blockId, lines[0]);

  // Remaining lines create new paragraph blocks below
  let prev = blockId;
  for (let i = 1; i < lines.length; i++) {
    const newBlock = createParagraphBlock(prev);
    setBlockText(newBlock.blockId, lines[i]);
    prev = newBlock.blockId;
  }

  // Caret moves to last inserted block
  setCaret(prev);

  return true;
}
