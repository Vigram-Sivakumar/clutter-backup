/**
 * Block - Universal block wrapper for all editor blocks
 *
 * GROUND RULES (LOCKED):
 * - Block ≠ inline
 * - Chrome, hover zones, metadata live OUTSIDE text flow
 * - Only .block-content is editable
 * - This wrapper is used for EVERY block type
 *
 * INVARIANTS:
 * - blockId: UUID identity (hover, chrome, selection, persistence)
 * - indent: Layout only (padding on content, never DOM nesting)
 * - collapsed: Hides children at render layer (not inside Block)
 * - createdAt/updatedAt: Metadata only (lives in meta slot)
 *
 * Structure:
 * ┌─────────────────────────────────────────────┐
 * │ [LEFT GUTTER]  [CONTENT]  [RIGHT GUTTER]   │
 * │  - Meta slot                                │
 * │  - Hover left   Editable   Hover right     │
 * └─────────────────────────────────────────────┘
 */

import React from 'react';
import { useBlockHover } from '../../hooks/useBlockHover';
import type { BlockModel } from '../../types/block';

interface BlockProps {
  block: BlockModel;
  children: React.ReactNode;
  className?: string;
}

const INDENT_UNIT = 24; // px per indent level (matches Notion/Craft/Tana)

export function Block({ block, children, className }: BlockProps) {
  const hover = useBlockHover(block.blockId);

  // Indent applied to content only, gutters stay fixed at -64 / -40
  const contentPadding = block.indent * INDENT_UNIT;

  return (
    <div
      className={`block ${className || ''}`}
      data-block-id={block.blockId}
      data-indent={block.indent}
      data-collapsed={block.collapsed}
      onMouseEnter={hover.onEnter}
      onMouseLeave={hover.onLeave}
    >
      {/* LEFT GUTTER */}
      <div className="block-gutter-left">
        <div className="block-meta-slot">
          {/* Metadata: clock / dot / status */}
          {/* createdAt / updatedAt rendered here */}
        </div>
        <div className="block-hover-left" />
      </div>

      {/* CONTENT */}
      <div style={{ paddingLeft: contentPadding }}>{children}</div>

      {/* RIGHT GUTTER */}
      <div className="block-gutter-right">
        <div className="block-hover-right" />
      </div>
    </div>
  );
}
