/**
 * Block Store - Single source of truth for block data
 *
 * RULES:
 * - Flat array
 * - Order = visual order
 * - No tree yet
 * - Indent is numeric only
 *
 * This is the Notion/Craft/Tana core loop.
 */

import type { BlockModel } from '../types/block';
import { execute } from './historyStore';
import { scheduleAutosave } from './persistenceStore';
import { focusBlock as focusBlockContent } from './editorRefs';

export const blocks: BlockModel[] = [];

// Subscriber pattern for structural changes only
type BlockStoreListener = () => void;
const listeners = new Set<BlockStoreListener>();

export function subscribe(listener: BlockStoreListener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyStructuralChange() {
  listeners.forEach((fn) => fn());
}

// ASSERTION: Crash immediately if duplicate blockIds exist
function assertUniqueIds() {
  const seen = new Set<string>();
  for (const b of blocks) {
    if (seen.has(b.blockId)) {
      console.error('DUPLICATE BLOCK ID DETECTED:', b.blockId);
      console.error(
        'Current blocks:',
        blocks.map((b) => ({
          id: b.blockId,
          type: b.type,
          text: b.content.text,
        }))
      );
      throw new Error(`Duplicate blockId detected: ${b.blockId}`);
    }
    seen.add(b.blockId);
  }
}

// 🔒 TRAILING EMPTY PARAGRAPH (Apple Notes / Notion pattern)
// Ensures there is always exactly one empty paragraph at the end
// - Always type: 'paragraph'
// - Always indent: 0
// - Always empty text
// - Never records history
export function ensureTrailingEmptyBlock() {
  if (blocks.length === 0) return;

  const last = blocks[blocks.length - 1];

  const isValidTrailing =
    last.type === 'paragraph' && last.indent === 0 && last.content.text === '';

  if (isValidTrailing) return; // Already correct

  // Create trailing empty paragraph (no history, no notification yet)
  createParagraphBlock(last.blockId, 0, false);
}

export function createParagraphBlock(
  afterBlockId?: string,
  indent = 0,
  recordHistory = true
): BlockModel {
  const now = new Date().toISOString();

  const block: BlockModel = {
    blockId: crypto.randomUUID(),
    type: 'paragraph',
    indent,
    collapsed: false,
    createdAt: now,
    updatedAt: now,
    content: { text: '' },
  };

  let index: number;

  if (!afterBlockId) {
    index = blocks.length;
  } else {
    index = blocks.findIndex((b) => b.blockId === afterBlockId) + 1;
  }

  // If recording history, let execute()/apply() do the mutation
  // If not recording (e.g., initial load), do the mutation directly
  if (recordHistory) {
    execute({ type: 'create', block, index });
  } else {
    blocks.splice(index, 0, block);
  }

  // Assert no duplicates (will crash with stack trace if duplicate created)
  assertUniqueIds();

  // Notify structural change (causes re-render)
  notifyStructuralChange();

  // Trigger autosave
  scheduleAutosave();

  // Ensure trailing empty block (only if this was a user action)
  if (recordHistory) {
    ensureTrailingEmptyBlock();
  }

  return block;
}

export function focusNextBlock(currentBlockId: string): void {
  const index = blocks.findIndex((b) => b.blockId === currentBlockId);
  const nextBlock = blocks[index + 1];

  if (nextBlock) {
    focusBlockContent(nextBlock.blockId);
  }
}

let slashMenuBlockId: string | null = null;

export function openSlashMenu(blockId: string): void {
  slashMenuBlockId = blockId;
  // Slash menu implementation (block-scoped)
  // TODO: Wire to slash menu component
  console.log('Open slash menu for block:', blockId);
}

export function closeSlashMenu(): void {
  slashMenuBlockId = null;
}

export function getSlashMenuBlockId(): string | null {
  return slashMenuBlockId;
}

export function executeSlashCommand(command: string): void {
  if (!slashMenuBlockId) return;

  const typeMap: Record<string, BlockModel['type']> = {
    heading: 'heading',
    code: 'code',
    paragraph: 'paragraph',
    list: 'list-item',
  };

  const targetType = typeMap[command];
  if (targetType) {
    transformBlock(slashMenuBlockId, targetType);

    // Reset indent when transforming to paragraph
    if (targetType === 'paragraph') {
      const block = blocks.find((b) => b.blockId === slashMenuBlockId);
      if (block) {
        updateBlock(slashMenuBlockId, { indent: 0 });
      }
    }

    closeSlashMenu();
    focusBlock(slashMenuBlockId);
  }
}

export function removeBlock(blockId: string, recordHistory = true): void {
  const index = blocks.findIndex((b) => b.blockId === blockId);
  if (index === -1) return;

  // If recording history, let execute()/apply() do the mutation
  // If not recording, do the mutation directly
  if (recordHistory) {
    const removed = [blocks[index]];
    execute({ type: 'remove', blocks: removed, index });
  } else {
    blocks.splice(index, 1);
  }

  // Notify structural change (causes re-render)
  notifyStructuralChange();

  // Trigger autosave
  scheduleAutosave();

  // Ensure trailing empty block
  ensureTrailingEmptyBlock();
}

export function removeBlocksInRange(
  from: string,
  to: string,
  recordHistory = true
): void {
  const fromIndex = blocks.findIndex((b) => b.blockId === from);
  const toIndex = blocks.findIndex((b) => b.blockId === to);

  if (fromIndex === -1 || toIndex === -1) return;

  const start = Math.min(fromIndex, toIndex);
  const end = Math.max(fromIndex, toIndex);
  const count = end - start + 1;

  // If recording history, let execute()/apply() do the mutation
  // If not recording, do the mutation directly
  if (recordHistory) {
    const removed = blocks.slice(start, end + 1);
    execute({ type: 'remove', blocks: removed, index: start });
  } else {
    blocks.splice(start, count);
  }

  // Notify structural change (causes re-render)
  notifyStructuralChange();

  // Trigger autosave
  scheduleAutosave();

  // Ensure trailing empty block
  ensureTrailingEmptyBlock();
}

export function getPreviousBlock(blockId: string): BlockModel | null {
  const index = blocks.findIndex((b) => b.blockId === blockId);
  return index > 0 ? blocks[index - 1] : null;
}

export function getNextBlock(blockId: string): BlockModel | null {
  const index = blocks.findIndex((b) => b.blockId === blockId);
  return index < blocks.length - 1 ? blocks[index + 1] : null;
}

export function focusBlock(blockId: string): void {
  focusBlockContent(blockId);
}

export function getBlockText(blockId: string): string {
  const element = document.querySelector(
    `[data-block-id="${blockId}"] .block-content`
  ) as HTMLElement;

  return element?.textContent ?? '';
}

export function clearBlockText(blockId: string): void {
  const element = document.querySelector(
    `[data-block-id="${blockId}"] .block-content`
  ) as HTMLElement;

  if (element) {
    element.textContent = '';
  }
}

export function setBlockText(
  blockId: string,
  text: string,
  recordHistory = true
): void {
  const block = blocks.find((b) => b.blockId === blockId);
  if (!block) return;

  const prevText = block.content.text;
  if (prevText === text) return; // No change

  // 🔒 DO NOT update DOM - it's uncontrolled, browser owns it
  // Only update the model

  // If recording history, let execute()/apply() update the model
  // If not recording, update the model directly
  if (recordHistory) {
    execute({ type: 'setText', blockId, prev: prevText, next: text });
  } else {
    block.content.text = text;
  }

  // Trigger autosave (does NOT cause re-render)
  scheduleAutosave();

  // Ensure trailing empty block
  ensureTrailingEmptyBlock();
}

export function getNearestRemainingBlock(
  from: string,
  to: string
): string | null {
  const fromIndex = blocks.findIndex((b) => b.blockId === from);
  const toIndex = blocks.findIndex((b) => b.blockId === to);

  if (fromIndex === -1 || toIndex === -1) return null;

  const start = Math.min(fromIndex, toIndex);

  // Try to get block before range
  if (start > 0) {
    return blocks[start - 1].blockId;
  }

  // Try to get block after range (will be at start index after deletion)
  const end = Math.max(fromIndex, toIndex);
  if (end < blocks.length - 1) {
    return blocks[end + 1].blockId;
  }

  return null;
}

export function updateBlock(
  blockId: string,
  updates: Partial<BlockModel>
): void {
  const block = blocks.find((b) => b.blockId === blockId);
  if (block) {
    Object.assign(block, updates);

    // Notify structural change (indent/collapse changes need re-render)
    notifyStructuralChange();

    // Trigger autosave
    scheduleAutosave();
  }
}

export function transformBlock(
  blockId: string,
  nextType: BlockModel['type'],
  recordHistory = true
): void {
  const block = blocks.find((b) => b.blockId === blockId);
  if (!block) return;

  const fromType = block.type;
  if (fromType === nextType) return; // No change

  // If recording history, let execute()/apply() do the mutation
  // If not recording, do the mutation directly
  if (recordHistory) {
    execute({ type: 'transform', blockId, from: fromType, to: nextType });
  } else {
    block.type = nextType;
    block.updatedAt = new Date().toISOString();
  }

  // Notify structural change (transform needs re-render)
  notifyStructuralChange();

  // Trigger autosave
  scheduleAutosave();
}
