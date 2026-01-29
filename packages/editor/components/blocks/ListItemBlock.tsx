/**
 * ListItemBlock - List item block type
 *
 * RULES:
 * - Flat array only (no parent/child)
 * - Indent = visual only
 * - Order = array order
 * - Bullet shown via CSS
 */

import React from 'react';
import { Block } from './Block';
import type { BlockModel } from '../../types/block';
import {
  createParagraphBlock,
  removeBlock,
  getNextBlock,
  getBlockText,
  setBlockText,
  updateBlock,
  transformBlock,
} from '../../state/blockStore';
import { setCaret } from '../../state/selectionStore';
import { composition } from '../../state/compositionStore';
import {
  registerBlockContent,
  focusBlock as focusBlockContent,
} from '../../state/editorRefs';

interface ListItemBlockProps {
  block: BlockModel;
  className?: string;
  showPlaceholder: boolean;
}

const MAX_INDENT = 8;

export function ListItemBlock({
  block,
  className,
  showPlaceholder,
}: ListItemBlockProps) {
  const didInitRef = React.useRef(false);

  const handleRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      registerBlockContent(block.blockId, el);

      if (!el) return;
      if (didInitRef.current) return;

      el.textContent = block.content.text;
      didInitRef.current = true;
    },
    [block.blockId]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Tab: Increase indent
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const newIndent = Math.min(block.indent + 1, MAX_INDENT);
      updateBlock(block.blockId, { indent: newIndent });
      return;
    }

    // Shift+Tab: Decrease indent
    if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      const newIndent = Math.max(0, block.indent - 1);
      updateBlock(block.blockId, { indent: newIndent });
      return;
    }

    // Enter: Create new list-item with same indent
    if (e.key === 'Enter') {
      e.preventDefault();

      const newBlock = createParagraphBlock(block.blockId, block.indent);
      transformBlock(newBlock.blockId, 'list-item');
      focusBlockContent(newBlock.blockId);
      return;
    }

    // Backspace: Empty block behavior
    if (e.key === 'Backspace') {
      const text = getBlockText(block.blockId);
      if (text.length > 0) return;

      e.preventDefault();

      // If indented, decrease indent
      if (block.indent > 0) {
        updateBlock(block.blockId, { indent: block.indent - 1 });
        return;
      }

      // If indent = 0, transform to paragraph
      transformBlock(block.blockId, 'paragraph');
      return;
    }

    // Delete: Remove next block if current is empty
    if (e.key === 'Delete') {
      const text = getBlockText(block.blockId);
      if (text.length > 0) return;

      e.preventDefault();

      const next = getNextBlock(block.blockId);
      if (!next) return;

      removeBlock(next.blockId);
      return;
    }
  };

  const handleCompositionStart = () => {
    composition.start(block.blockId);
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLDivElement>) => {
    composition.end(block.blockId);
    const text = e.currentTarget.textContent ?? '';
    setBlockText(block.blockId, text);
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    if (composition.is(block.blockId)) return;

    const text = e.currentTarget.textContent ?? '';
    if (text.endsWith('/')) {
      queueMicrotask(() => openSlashMenu(block.blockId));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const text = e.currentTarget.textContent ?? '';
    setBlockText(block.blockId, text);
  };

  // 🔒 Track focus for placeholder logic (idempotent, no re-render if same block)
  const handleFocus = () => {
    setCaret(block.blockId);
  };

  return (
    <Block block={block} className={`${className} list-item`}>
      {/* Bullet */}
      <div
        className="bullet"
        style={{
          position: 'absolute',
          left: '-24px',
          top: '0.5em',
          width: '4px',
          height: '4px',
          borderRadius: '50%',
          backgroundColor: '#000',
        }}
      />

      <div
        ref={handleRef}
        className="block-content"
        contentEditable
        data-placeholder={showPlaceholder ? 'List item' : ''}
        suppressContentEditableWarning
        spellCheck
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onInput={handleInput}
        onBlur={handleBlur}
        onFocus={handleFocus}
      />
    </Block>
  );
}
