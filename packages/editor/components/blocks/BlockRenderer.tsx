/**
 * BlockRenderer - Single switch point for all block rendering
 *
 * RULES:
 * - ONE renderer
 * - No JSX conditionals elsewhere
 * - All blocks go through this
 * - Applies selection classes
 *
 * SELECTION:
 * - Visual selection = CSS only
 * - No DOM ranges
 * - Block array order = truth
 *
 * This is the Notion/Craft/Tana spine.
 */

import React from 'react';
import { ParagraphBlock } from './ParagraphBlock';
import { HeadingBlock } from './HeadingBlock';
import { CodeBlockNew } from './CodeBlockNew';
import { ListItemBlock } from './ListItemBlock';
import type { BlockModel } from '../../types/block';
import { getSelection } from '../../state/selectionStore';
import { isBlockInRange } from '../../state/selectionUtils';
import { blocks } from '../../state/blockStore';

interface BlockRendererProps {
  block: BlockModel;
}

export function BlockRenderer({ block }: BlockRendererProps) {
  const sel = getSelection();

  const isCaret = sel?.type === 'caret' && sel.blockId === block.blockId;

  const isRange =
    sel?.type === 'range' && isBlockInRange(block.blockId, sel.from, sel.to);

  const isStart = sel?.type === 'range' && sel.from === block.blockId;
  const isEnd = sel?.type === 'range' && sel.to === block.blockId;

  const className = [
    isCaret && 'is-caret',
    isRange && 'is-selected',
    isStart && 'is-selected-start',
    isEnd && 'is-selected-end',
  ]
    .filter(Boolean)
    .join(' ');

  // 🔒 PLACEHOLDER LOGIC (Apple Notes / Notion pattern with trailing empty block)
  // Rule 1: Editor empty (only 1 block, which is the trailing empty) → always show "Start writing..."
  // Rule 2: Editor not empty → show placeholder only on focused empty blocks
  const isOnlyBlock = blocks.length === 1;
  const showPlaceholder = block.content.text === '' && (isOnlyBlock || isCaret);

  switch (block.type) {
    case 'paragraph':
      return (
        <ParagraphBlock
          block={block}
          className={className}
          showPlaceholder={showPlaceholder}
          isOnlyBlock={isOnlyBlock}
        />
      );
    case 'heading':
      return (
        <HeadingBlock
          block={block}
          className={className}
          showPlaceholder={showPlaceholder}
        />
      );
    case 'code':
      return (
        <CodeBlockNew
          block={block}
          className={className}
          showPlaceholder={showPlaceholder}
        />
      );
    case 'list-item':
      return (
        <ListItemBlock
          block={block}
          className={className}
          showPlaceholder={showPlaceholder}
        />
      );
    default:
      return null;
  }
}
