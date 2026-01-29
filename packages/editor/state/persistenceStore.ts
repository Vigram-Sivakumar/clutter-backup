/**
 * Persistence Store - Save/Load editor state
 *
 * RULES:
 * - Blocks only (no selection, no history, no DOM)
 * - Deterministic serialization
 * - Version-based hydration (migration-ready)
 * - Autosave with debounce
 */

import type { BlockModel } from '../types/block';
import { blocks, ensureTrailingEmptyBlock } from './blockStore';

interface PersistedState {
  version: 1;
  blocks: BlockModel[];
}

const STORAGE_KEY = 'clutter-editor-state';
const AUTOSAVE_DELAY = 500; // ms

let autosaveTimer: ReturnType<typeof setTimeout> | null = null;

export function serialize(): string {
  return JSON.stringify({ version: 1, blocks } as PersistedState);
}

export function hydrate(json: string): void {
  try {
    const data = JSON.parse(json) as PersistedState;

    switch (data.version) {
      case 1:
        hydrateV1(data);
        break;
      default:
        throw new Error(
          `Unsupported version: ${(data as { version: number }).version}`
        );
    }
  } catch (error) {
    console.error('Failed to hydrate editor state:', error);
    throw error;
  }
}

function hydrateV1(data: PersistedState): void {
  if (!Array.isArray(data.blocks)) {
    throw new Error('Invalid blocks data');
  }

  // Deduplicate by blockId (keep first occurrence)
  const seen = new Set<string>();
  const unique = data.blocks.filter((block) => {
    if (seen.has(block.blockId)) {
      console.warn('Duplicate blockId found during hydration:', block.blockId);
      return false;
    }
    seen.add(block.blockId);
    return true;
  });

  setBlocks(unique);

  // Ensure trailing empty block (Apple Notes pattern)
  ensureTrailingEmptyBlock();

  // If we deduplicated or added trailing block, save the cleaned state back to localStorage
  if (unique.length !== data.blocks.length || blocks.length !== unique.length) {
    console.log(
      `Normalized state (dedup: ${data.blocks.length - unique.length}, blocks now: ${blocks.length}), saving...`
    );
    save();
  }
}

export function setBlocks(newBlocks: BlockModel[]): void {
  // Clear existing blocks
  blocks.length = 0;

  // Add new blocks
  blocks.push(...newBlocks);
}

export function save(): void {
  try {
    const json = serialize();
    localStorage.setItem(STORAGE_KEY, json);
  } catch (error) {
    console.error('Failed to save editor state:', error);
  }
}

export function load(): boolean {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) return false;

    hydrate(json);
    return true;
  } catch (error) {
    console.error('Failed to load editor state:', error);
    return false;
  }
}

export function scheduleAutosave(): void {
  if (autosaveTimer) {
    clearTimeout(autosaveTimer);
  }

  autosaveTimer = setTimeout(() => {
    save();
    autosaveTimer = null;
  }, AUTOSAVE_DELAY);
}

export function clear(): void {
  localStorage.removeItem(STORAGE_KEY);
  blocks.length = 0;
}
