/**
 * Deletion Store - Range deletion logic
 *
 * RULES:
 * - Deletes whole blocks only
 * - No partial text deletion
 * - Visual selection cleared
 * - No DOM ranges
 * - No cursor math
 */

import { removeBlocksInRange, blocks } from './blockStore';
import { getSelection, setCaret, clearSelection } from './selectionStore';

export function handleRangeDelete(): boolean {
  const selection = getSelection();

  if (selection?.type !== 'range') return false;

  const { from, to } = selection;

  // Find remaining block (first one before range)
  const fromIndex = blocks.findIndex((b) => b.blockId === from);
  const toIndex = blocks.findIndex((b) => b.blockId === to);

  if (fromIndex === -1 || toIndex === -1) return false;

  const start = Math.min(fromIndex, toIndex);

  // Remove blocks in range
  removeBlocksInRange(from, to);

  // Find first remaining block
  const remaining = blocks[Math.max(0, start - 1)];

  if (remaining) {
    setCaret(remaining.blockId);
  } else {
    clearSelection();
  }

  return true;
}
