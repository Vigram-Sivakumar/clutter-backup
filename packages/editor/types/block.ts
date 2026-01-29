/**
 * Block Data Contract (LOCKED)
 *
 * Block-level invariants, not editor concerns.
 *
 * RULES:
 * - paragraph is just a block type, not a component
 * - No ProseMirror node assumptions
 * - Flat list, indentation is visual only
 */

export interface BlockModel {
  blockId: string; // UUID identity (stable)
  type: 'paragraph' | 'heading' | 'code' | 'list-item'; // extensible block types
  indent: number; // 0..n (visual hierarchy only)
  collapsed: boolean; // children visibility
  createdAt: string; // ISO
  updatedAt: string; // ISO
  content: {
    text: string; // inline tokens embedded via schema
  };
}
