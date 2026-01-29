/**
 * History Store - Undo/Redo (block-first, command-based)
 *
 * RULES:
 * - Only store intents, never DOM state
 * - Block array order = truth
 * - IME safe (record on composition end)
 * - Deterministic apply/revert
 *
 * GUARANTEES:
 * - No DOM snapshots
 * - No selection math
 * - Instant undo/redo
 * - Matches Notion/Craft behavior
 */

import type { BlockModel } from '../types/block';
import { blocks } from './blockStore';
import { setCaret } from './selectionStore';

export type Command =
  | { type: 'create'; block: BlockModel; index: number }
  | { type: 'remove'; blocks: BlockModel[]; index: number }
  | {
      type: 'update';
      blockId: string;
      prev: Partial<BlockModel>;
      next: Partial<BlockModel>;
    }
  | {
      type: 'transform';
      blockId: string;
      from: BlockModel['type'];
      to: BlockModel['type'];
    }
  | { type: 'setText'; blockId: string; prev: string; next: string };

const undoStack: Command[] = [];
const redoStack: Command[] = [];

function apply(cmd: Command): void {
  switch (cmd.type) {
    case 'create': {
      // Insert at index
      blocks.splice(cmd.index, 0, cmd.block);
      setCaret(cmd.block.blockId);
      break;
    }

    case 'remove': {
      // Remove blocks at index
      blocks.splice(cmd.index, cmd.blocks.length);
      // Focus nearest block
      const nearest = blocks[Math.max(0, cmd.index - 1)];
      if (nearest) setCaret(nearest.blockId);
      break;
    }

    case 'update': {
      const block = blocks.find((b) => b.blockId === cmd.blockId);
      if (block) {
        Object.assign(block, cmd.next);
        setCaret(cmd.blockId);
      }
      break;
    }

    case 'transform': {
      const block = blocks.find((b) => b.blockId === cmd.blockId);
      if (block) {
        block.type = cmd.to;
        block.updatedAt = new Date().toISOString();
        setCaret(cmd.blockId);
      }
      break;
    }

    case 'setText': {
      const block = blocks.find((b) => b.blockId === cmd.blockId);
      if (block) {
        block.content.text = cmd.next;
        setCaret(cmd.blockId);
      }
      break;
    }
  }
}

function revert(cmd: Command): void {
  switch (cmd.type) {
    case 'create': {
      // Remove created block
      blocks.splice(cmd.index, 1);
      // Focus previous block
      const prev = blocks[Math.max(0, cmd.index - 1)];
      if (prev) setCaret(prev.blockId);
      break;
    }

    case 'remove': {
      // Reinsert exact blocks at index
      blocks.splice(cmd.index, 0, ...cmd.blocks);
      // Focus first reinserted block
      if (cmd.blocks[0]) setCaret(cmd.blocks[0].blockId);
      break;
    }

    case 'update': {
      const block = blocks.find((b) => b.blockId === cmd.blockId);
      if (block) {
        Object.assign(block, cmd.prev);
        setCaret(cmd.blockId);
      }
      break;
    }

    case 'transform': {
      const block = blocks.find((b) => b.blockId === cmd.blockId);
      if (block) {
        block.type = cmd.from;
        block.updatedAt = new Date().toISOString();
        setCaret(cmd.blockId);
      }
      break;
    }

    case 'setText': {
      const block = blocks.find((b) => b.blockId === cmd.blockId);
      if (block) {
        block.content.text = cmd.prev;
        setCaret(cmd.blockId);
      }
      break;
    }
  }
}

export function execute(cmd: Command): void {
  apply(cmd);
  undoStack.push(cmd);
  redoStack.length = 0; // Clear redo stack
}

export function undo(): boolean {
  const cmd = undoStack.pop();
  if (!cmd) return false;

  revert(cmd);
  redoStack.push(cmd);
  return true;
}

export function redo(): boolean {
  const cmd = redoStack.pop();
  if (!cmd) return false;

  apply(cmd);
  undoStack.push(cmd);
  return true;
}

export function canUndo(): boolean {
  return undoStack.length > 0;
}

export function canRedo(): boolean {
  return redoStack.length > 0;
}

export function clearHistory(): void {
  undoStack.length = 0;
  redoStack.length = 0;
}
