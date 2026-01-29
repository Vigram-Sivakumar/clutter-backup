/**
 * Selection Utilities - Range math (array order only)
 *
 * RULES:
 * - Block array order = truth
 * - No DOM ranges
 * - No geometry
 */

import { blocks } from './blockStore';

export function getBlockIds(): string[] {
  return blocks.map((b) => b.blockId);
}

export function isBlockInRange(id: string, from: string, to: string): boolean {
  const ids = getBlockIds();
  const a = ids.indexOf(from);
  const b = ids.indexOf(to);
  const i = ids.indexOf(id);

  if (a === -1 || b === -1 || i === -1) return false;

  const [min, max] = a < b ? [a, b] : [b, a];
  return i >= min && i <= max;
}

export function getBlocksInRange(from: string, to: string): string[] {
  const ids = getBlockIds();
  const a = ids.indexOf(from);
  const b = ids.indexOf(to);

  if (a === -1 || b === -1) return [];

  const [min, max] = a < b ? [a, b] : [b, a];
  return ids.slice(min, max + 1);
}
